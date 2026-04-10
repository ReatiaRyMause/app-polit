import { auth } from "@/auth";
import { db } from "@/lib/db";
import { groq } from "@/lib/groq";
import { NextResponse } from "next/server";

export interface SocialAnalysis {
  resumenEjecutivo:   string;
  estadoGeneral:      "critico" | "negativo" | "neutral" | "positivo" | "excelente";
  temasUrgentes:      { tema: string; urgencia: number; zona: string; descripcion: string }[];
  patrones:           string[];
  oportunidades:      string[];
  riesgos:            string[];
  sugerenciasDiscurso: string[];
  accionesInmediatas: string[];
  prediccion:         string;
}

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const since7d  = new Date(Date.now() - 7  * 24 * 60 * 60 * 1000);
  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const [
    menciones7d, menciones24h,
    temasPorZona, emocionesDist,
    keywords, alertas,
    astroCount,
  ] = await Promise.all([
    db.mencion.count({ where: { fecha: { gte: since7d } } }),
    db.mencion.count({ where: { fecha: { gte: since24h } } }),
    db.mencion.groupBy({
      by: ["zona", "tema"],
      where: { fecha: { gte: since7d }, tema: { not: null }, zona: { not: null } },
      _count: { id: true },
      _avg:   { sentimiento: true },
      orderBy: { _count: { id: "desc" } },
    }),
    db.mencion.groupBy({
      by: ["emocion"],
      where: { fecha: { gte: since7d }, emocion: { not: null } },
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
    }),
    db.keyword.findMany({ where: { activa: true }, orderBy: { urgencia: "desc" } }),
    db.alerta.findMany({ where: { resuelta: false }, orderBy: { createdAt: "desc" }, take: 5 }),
    db.mencion.count({ where: { esAstroturfing: true, fecha: { gte: since7d } } }),
  ]);

  const sentAvg7d = await db.mencion.aggregate({
    where: { fecha: { gte: since7d } },
    _avg: { sentimiento: true },
  });

  const contexto = `
DATOS DE SOCIAL LISTENING — ÚLTIMOS 7 DÍAS

Menciones totales: ${menciones7d} (últimas 24h: ${menciones24h})
Sentimiento promedio: ${(sentAvg7d._avg.sentimiento ?? 0).toFixed(2)} (-1 muy negativo, +1 muy positivo)
Menciones sospechosas de astroturfing: ${astroCount}

KEYWORDS POR URGENCIA:
${keywords.map((k) => `- "${k.palabra}" urgencia ${k.urgencia}/10 (${k.zona})`).join("\n")}

TEMAS MÁS MENCIONADOS POR ZONA:
${temasPorZona.slice(0, 12).map((t) => `- [${t.zona}] ${t.tema}: ${t._count.id} menciones, sentimiento ${(t._avg.sentimiento ?? 0).toFixed(2)}`).join("\n")}

DISTRIBUCIÓN DE EMOCIONES:
${emocionesDist.map((e) => `- ${e.emocion}: ${e._count.id} menciones`).join("\n")}

ALERTAS ACTIVAS:
${alertas.length > 0 ? alertas.map((a) => `- [${a.nivel}] ${a.titulo}: ${a.desc}`).join("\n") : "Sin alertas activas"}
`.trim();

  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      {
        role: "system",
        content: `Eres un estratega político experto en análisis de redes sociales y opinión pública mexicana.
Analiza los datos de social listening y genera un análisis estratégico completo.
Responde ÚNICAMENTE con JSON válido:
{
  "resumenEjecutivo": "<párrafo de 3-4 oraciones con el estado actual>",
  "estadoGeneral": "<critico|negativo|neutral|positivo|excelente>",
  "temasUrgentes": [{"tema":"<tema>","urgencia":<1-10>,"zona":"<URBANA|RURAL|MIXTA>","descripcion":"<por qué es urgente>"}],
  "patrones": ["<patrón detectado en los datos>"],
  "oportunidades": ["<oportunidad estratégica concreta>"],
  "riesgos": ["<riesgo político identificado>"],
  "sugerenciasDiscurso": ["<sugerencia concreta de mensaje o narrativa>"],
  "accionesInmediatas": ["<acción específica para las próximas 48h>"],
  "prediccion": "<predicción de cómo evolucionará el sentimiento en los próximos 7 días>"
}
Genera mínimo 3 elementos en cada array. Sé específico y accionable.`,
      },
      { role: "user", content: `Analiza estos datos:\n\n${contexto}` },
    ],
    temperature: 0.3,
    max_tokens:  1200,
  });

  const raw = completion.choices[0]?.message?.content ?? "{}";
  try {
    const match  = raw.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(match?.[0] ?? "{}");
    return NextResponse.json(parsed);
  } catch {
    return NextResponse.json({ error: "Error procesando análisis" }, { status: 500 });
  }
}
