import { auth } from "@/auth";
import { groq } from "@/lib/groq";
import { NextRequest, NextResponse } from "next/server";
import { extractTwitterPost } from "@/lib/extractors/twitter-post";
import { extractYouTubePost } from "@/lib/extractors/youtube-post";
import { extractGenericPost } from "@/lib/extractors/generic-post";
import { extractFromImage } from "@/lib/extractors/image-post";

export interface PublicacionItem {
  id:      string;
  label:   string; // nombre que el usuario le da
  tipo:    "url" | "texto" | "imagen";
  input:   string; // url o texto
  imagen?: string; // base64
}

export interface PublicacionResultado {
  id:          string;
  label:       string;
  fuente:      string;
  texto:       string;
  sentimiento: number;
  emocionPrincipal: string;
  temas:       string[];
  puntuacion:  number;
  alcance:     string;
  fortalezas:  string[];
  debilidades: string[];
  recomendacion: string; // recomendación principal
}

export interface ComparacionResultado {
  publicaciones:    PublicacionResultado[];
  mejorPublicacion: string; // id
  peorPublicacion:  string; // id
  sentimientoPromedio: number;
  temasComunes:     string[];
  patronesDetectados: string[];
  recomendacionGeneral: string;
}

const SYSTEM_PROMPT = `Eres un experto en marketing político. Analiza esta publicación y responde ÚNICAMENTE con JSON:
{
  "sentimiento": <-1.0 a 1.0>,
  "emocionPrincipal": "<enojo|miedo|esperanza|orgullo|cinismo|neutral>",
  "temas": ["<tema1>","<tema2>"],
  "puntuacion": <1-10>,
  "alcance": "<bajo|medio|alto|viral>",
  "fortalezas": ["<f1>","<f2>"],
  "debilidades": ["<d1>","<d2>"],
  "recomendacion": "<acción concreta más importante para mejorar esta publicación>"
}`;

async function extractText(item: PublicacionItem): Promise<{ texto: string; fuente: string }> {
  if (item.tipo === "texto") return { texto: item.input, fuente: "texto" };

  if (item.tipo === "url") {
    const url = item.input;
    const fuente = /twitter\.com|x\.com/i.test(url) ? "X/Twitter"
      : /youtube\.com|youtu\.be/i.test(url) ? "YouTube"
      : /facebook\.com/i.test(url) ? "Facebook"
      : /instagram\.com/i.test(url) ? "Instagram"
      : "Web";

    if (/twitter\.com|x\.com/i.test(url)) {
      const d = await extractTwitterPost(url);
      return { texto: d?.texto ?? url, fuente };
    }
    if (/youtube\.com|youtu\.be/i.test(url)) {
      const d = await extractYouTubePost(url);
      return { texto: d?.texto ?? url, fuente };
    }
    const d = await extractGenericPost(url);
    return { texto: d?.texto ?? url, fuente };
  }

  if (item.tipo === "imagen" && item.imagen) {
    const blob = await fetch(item.imagen).then((r) => r.blob());
    const file = new File([blob], "img.png", { type: "image/png" });
    const d = await extractFromImage(file);
    return { texto: d.texto, fuente: d.red ?? "imagen" };
  }

  return { texto: item.input, fuente: "manual" };
}

async function analyzeOne(texto: string): Promise<Omit<PublicacionResultado, "id" | "label" | "fuente" | "texto">> {
  const completion = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user",   content: `Analiza: "${texto.slice(0, 600)}"` },
    ],
    temperature: 0.2,
    max_tokens:  400,
  });

  const raw = completion.choices[0]?.message?.content ?? "{}";
  try {
    const match  = raw.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(match?.[0] ?? "{}");
    return {
      sentimiento:      parsed.sentimiento      ?? 0,
      emocionPrincipal: parsed.emocionPrincipal ?? "neutral",
      temas:            parsed.temas            ?? [],
      puntuacion:       parsed.puntuacion       ?? 5,
      alcance:          parsed.alcance          ?? "medio",
      fortalezas:       parsed.fortalezas       ?? [],
      debilidades:      parsed.debilidades      ?? [],
      recomendacion:    parsed.recomendacion    ?? "",
    };
  } catch {
    return { sentimiento: 0, emocionPrincipal: "neutral", temas: [], puntuacion: 5, alcance: "medio", fortalezas: [], debilidades: [], recomendacion: "" };
  }
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { publicaciones }: { publicaciones: PublicacionItem[] } = await req.json();
  if (!publicaciones?.length) return NextResponse.json({ error: "Sin publicaciones" }, { status: 400 });

  // Extraer texto de todas en paralelo
  const extracciones = await Promise.allSettled(publicaciones.map(extractText));

  // Analizar todas en paralelo
  const resultados: PublicacionResultado[] = await Promise.all(
    publicaciones.map(async (item, i) => {
      const ext = extracciones[i].status === "fulfilled"
        ? extracciones[i].value
        : { texto: item.input, fuente: "manual" };

      const analysis = await analyzeOne(ext.texto);
      return { id: item.id, label: item.label, fuente: ext.fuente, texto: ext.texto, ...analysis };
    })
  );

  // Análisis comparativo con IA
  const resumen = resultados.map((r, i) =>
    `Publicación ${i + 1} "${r.label}": puntuación ${r.puntuacion}/10, sentimiento ${r.sentimiento.toFixed(2)}, temas: ${r.temas.join(", ")}`
  ).join("\n");

  const comparacion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      {
        role: "system",
        content: `Eres un estratega político. Compara estas publicaciones y responde ÚNICAMENTE con JSON:
{
  "temasComunes": ["<tema>"],
  "patronesDetectados": ["<patron>"],
  "recomendacionGeneral": "<estrategia general para mejorar todas las publicaciones>"
}`,
      },
      { role: "user", content: `Compara:\n${resumen}` },
    ],
    temperature: 0.3,
    max_tokens:  400,
  });

  const rawComp = comparacion.choices[0]?.message?.content ?? "{}";
  let compData = { temasComunes: [], patronesDetectados: [], recomendacionGeneral: "" };
  try {
    const match = rawComp.match(/\{[\s\S]*\}/);
    compData = JSON.parse(match?.[0] ?? "{}");
  } catch { /* ignorar */ }

  const sorted = [...resultados].sort((a, b) => b.puntuacion - a.puntuacion);
  const sentPromedio = resultados.reduce((s, r) => s + r.sentimiento, 0) / resultados.length;

  const resultado: ComparacionResultado = {
    publicaciones:       resultados,
    mejorPublicacion:    sorted[0]?.id ?? "",
    peorPublicacion:     sorted[sorted.length - 1]?.id ?? "",
    sentimientoPromedio: sentPromedio,
    temasComunes:        compData.temasComunes        ?? [],
    patronesDetectados:  compData.patronesDetectados  ?? [],
    recomendacionGeneral: compData.recomendacionGeneral ?? "",
  };

  return NextResponse.json(resultado);
}
