/**
 * Pipeline de ingesta de datos — Fase 3
 * Recolecta menciones y las analiza con IA (Groq/Llama)
 */
import { db } from "@/lib/db";
import { fetchTwitterMentions } from "@/lib/collectors/twitter";
import { fetchYoutubeMentions } from "@/lib/collectors/youtube";
import { fetchNewsMentions } from "@/lib/collectors/serp";
import { analyzeBatch } from "@/lib/ai/analyzer";
import type { Fuente } from "@/app/generated/prisma/client";

export interface PipelineResult {
  keyword: string;
  total: number;
  saved: number;
  errors: string[];
}

export async function runPipelineForKeyword(keywordId: string, palabra: string): Promise<PipelineResult> {
  const errors: string[] = [];
  const allMentions: Array<{ fuente: Fuente; texto: string; url?: string; fecha: Date }> = [];

  // ── Recolección paralela ──────────────────────────────────────
  const [twitterResult, youtubeResult, newsResult] = await Promise.allSettled([
    fetchTwitterMentions(palabra),
    fetchYoutubeMentions(palabra),
    fetchNewsMentions(palabra),
  ]);

  if (twitterResult.status === "fulfilled") {
    allMentions.push(...twitterResult.value.map((m) => ({ ...m, fuente: m.fuente as Fuente })));
  } else {
    errors.push(`Twitter: ${twitterResult.reason?.message}`);
  }
  if (youtubeResult.status === "fulfilled") {
    allMentions.push(...youtubeResult.value.map((m) => ({ ...m, fuente: m.fuente as Fuente })));
  } else {
    errors.push(`YouTube: ${youtubeResult.reason?.message}`);
  }
  if (newsResult.status === "fulfilled") {
    allMentions.push(...newsResult.value.map((m) => ({ ...m, fuente: m.fuente as Fuente })));
  } else {
    errors.push(`Noticias: ${newsResult.reason?.message}`);
  }

  if (allMentions.length === 0) return { keyword: palabra, total: 0, saved: 0, errors };

  // ── Análisis con IA en batch ──────────────────────────────────
  let analyses;
  try {
    analyses = await analyzeBatch(allMentions.map((m) => m.texto));
  } catch (err: any) {
    errors.push(`IA: ${err.message}`);
    // Fallback: guardar sin análisis de IA
    analyses = allMentions.map(() => ({
      sentimiento: 0, emocion: "neutral", tema: "otro",
      zona: null, resumen: "", esAstroturfing: false,
    }));
  }

  // ── Persistencia ─────────────────────────────────────────────
  let saved = 0;
  for (let i = 0; i < allMentions.length; i++) {
    const mention  = allMentions[i];
    const analysis = analyses[i];

    await db.mencion.create({
      data: {
        keywordId,
        fuente:        mention.fuente,
        texto:         mention.texto.slice(0, 1000),
        sentimiento:   analysis.sentimiento,
        zona:          (analysis.zona && analysis.zona !== "null") ? analysis.zona : undefined,
        url:           mention.url,
        fecha:         mention.fecha,
        emocion:       analysis.emocion,
        tema:          analysis.tema,
        resumen:       analysis.resumen,
        esAstroturfing: analysis.esAstroturfing,
        analizadoConIA: true,
      },
    });
    saved++;
  }

  // ── Actualizar urgencia del keyword ───────────────────────────
  const scores = await db.mencion.findMany({
    where: { keywordId },
    select: { sentimiento: true },
    orderBy: { fecha: "desc" },
    take: 50,
  });

  const rawAvg = scores.length > 0
    ? scores.reduce((s, m) => s + (m.sentimiento ?? 0), 0) / scores.length
    : 0;
  const avg = isNaN(rawAvg) ? 0 : rawAvg;
  const urgencia = Math.round(Math.min(10, Math.max(1, 5 + (-avg * 5))));
  await db.keyword.update({ where: { id: keywordId }, data: { urgencia } });

  // ── Detectar astroturfing y crear alerta ──────────────────────
  const astroCount = analyses.filter((a) => a.esAstroturfing).length;
  if (astroCount >= 3) {
    const existing = await db.alerta.findFirst({
      where: { titulo: { contains: `Astroturfing: "${palabra}"` }, resuelta: false },
    });
    if (!existing) {
      await db.alerta.create({
        data: {
          nivel: "WARNING",
          titulo: `Astroturfing: "${palabra}"`,
          desc: `${astroCount} menciones sospechosas detectadas por IA. Posible campaña coordinada.`,
        },
      });
    }
  }

  // ── Crear alerta si urgencia alta ─────────────────────────────
  if (urgencia >= 8) {
    const existing = await db.alerta.findFirst({
      where: { titulo: { contains: `"${palabra}"` }, resuelta: false },
    });
    if (!existing) {
      await db.alerta.create({
        data: {
          nivel: urgencia >= 9 ? "CRITICAL" : "WARNING",
          titulo: `Alerta IA: "${palabra}"`,
          desc: `Urgencia ${urgencia}/10. Sentimiento promedio: ${avg.toFixed(2)}. ${saved} menciones analizadas.`,
        },
      });
    }
  }

  return { keyword: palabra, total: allMentions.length, saved, errors };
}

export async function runFullPipeline(): Promise<PipelineResult[]> {
  const keywords = await db.keyword.findMany({ where: { activa: true } });
  // Procesar todas las keywords en paralelo
  const results = await Promise.all(
    keywords.map((kw) => runPipelineForKeyword(kw.id, kw.palabra))
  );
  return results;
}
