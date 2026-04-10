import { auth } from "@/auth";
import { groq } from "@/lib/groq";
import { NextRequest, NextResponse } from "next/server";
import * as cheerio from "cheerio";

export interface PublicacionAnalisis {
  texto:            string;
  fuente:           string;
  sentimiento:      number;
  emocionPrincipal: string;
  emociones:        { nombre: string; porcentaje: number }[];
  temas:            string[];
  alcanceEstimado:  string;
  audienciaObjetivo: string;
  puntosDolorDetectados: string[];
  fortalezas:       string[];
  debilidades:      string[];
  recomendaciones:  string[];
  mensajeClave:     string;
  llamadaAccion:    string;
  puntuacion:       number;
  // Reacciones
  reacciones?: {
    likes?: number; loves?: number; hahas?: number;
    wows?: number; sads?: number; angrys?: number; shares?: number; comments?: number;
  };
  analisisReacciones?: string;
  analisisComentarios?: { texto: string; sentimiento: number; tema: string }[];
  resumenComentarios?: string;
}

const SYSTEM_PROMPT = `Eres un experto en marketing político y análisis de redes sociales.
Analiza el contenido de una publicación política (incluyendo reacciones y comentarios si se proporcionan) y responde ÚNICAMENTE con JSON válido:
{
  "sentimiento": <-1.0 a 1.0>,
  "emocionPrincipal": "<enojo|miedo|esperanza|orgullo|cinismo|neutral>",
  "emociones": [{"nombre":"<emocion>","porcentaje":<0-100>}],
  "temas": ["<tema1>","<tema2>"],
  "alcanceEstimado": "<bajo|medio|alto|viral> — <razón breve>",
  "audienciaObjetivo": "<descripción del segmento al que apela>",
  "puntosDolorDetectados": ["<punto1>","<punto2>"],
  "fortalezas": ["<fortaleza1>","<fortaleza2>"],
  "debilidades": ["<debilidad1>","<debilidad2>"],
  "recomendaciones": ["<recomendacion1>","<recomendacion2>","<recomendacion3>"],
  "mensajeClave": "<el mensaje central en una oración>",
  "llamadaAccion": "<qué acción debería agregar o mejorar>",
  "puntuacion": <1-10>,
  "analisisReacciones": "<interpretación estratégica de las reacciones: qué dicen sobre la recepción del mensaje>",
  "analisisComentarios": [{"texto":"<comentario resumido>","sentimiento":<-1 a 1>,"tema":"<tema>"}],
  "resumenComentarios": "<síntesis de lo que dicen los comentarios y qué revela sobre la audiencia>"
}`;

async function extractTextFromUrl(url: string): Promise<string> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; bot/1.0)" },
      signal: AbortSignal.timeout(8000),
    });
    const html = await res.text();
    const $    = cheerio.load(html);

    // Extraer meta tags de OG (Facebook, Twitter, etc.)
    const ogTitle       = $('meta[property="og:title"]').attr("content") ?? "";
    const ogDescription = $('meta[property="og:description"]').attr("content") ?? "";
    const twitterDesc   = $('meta[name="twitter:description"]').attr("content") ?? "";
    const bodyText      = $("p, h1, h2, h3").map((_, el) => $(el).text()).get().join(" ").slice(0, 800);

    return [ogTitle, ogDescription, twitterDesc, bodyText].filter(Boolean).join("\n").slice(0, 1200);
  } catch {
    return "";
  }
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const contentType = req.headers.get("content-type") ?? "";
  let textoPublicacion = "";
  let fuente = "manual";
  let reacciones: string | null = null;
  let comentarios: string | null = null;

  if (contentType.includes("multipart/form-data")) {
    const form       = await req.formData();
    const url        = form.get("url")        as string | null;
    const texto      = form.get("texto")      as string | null;
    const imagen     = form.get("imagen")     as File   | null;
    reacciones  = form.get("reacciones")  as string | null;
    comentarios = form.get("comentarios") as string | null;

    if (url?.trim()) {
      fuente = url.includes("facebook") ? "Facebook" :
               url.includes("twitter") || url.includes("x.com") ? "X/Twitter" :
               url.includes("instagram") ? "Instagram" :
               url.includes("tiktok") ? "TikTok" : "Web";
      textoPublicacion = await extractTextFromUrl(url.trim());
      if (!textoPublicacion) textoPublicacion = `URL de publicación: ${url}`;
    }

    if (texto?.trim()) {
      textoPublicacion = texto.trim();
      fuente = "texto manual";
    }

    if (imagen && !textoPublicacion) {
      // Para imágenes usamos llama con visión si está disponible, sino pedimos descripción
      const bytes  = await imagen.arrayBuffer();
      const base64 = Buffer.from(bytes).toString("base64");
      const mime   = imagen.type;

      const visionRes = await groq.chat.completions.create({
        model: "meta-llama/llama-4-scout-17b-16e-instruct",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Describe el texto y contenido de esta publicación de red social en español. Extrae todo el texto visible, reacciones, comentarios si los hay, y el mensaje principal.",
              },
              { type: "image_url", image_url: { url: `data:${mime};base64,${base64}` } },
            ] as any,
          },
        ],
        max_tokens: 600,
      });

      textoPublicacion = visionRes.choices[0]?.message?.content ?? "";
      fuente = "imagen";
    }
  }

  if (!textoPublicacion) {
    return NextResponse.json({ error: "No se pudo extraer contenido de la publicación" }, { status: 400 });
  }

  // Construir contexto completo con reacciones y comentarios
  let contextoCompleto = `PUBLICACIÓN:\n${textoPublicacion}`;

  let reaccionesObj: any = null;
  if (reacciones?.trim()) {
    try { reaccionesObj = JSON.parse(reacciones); } catch { /* ignorar */ }
    contextoCompleto += `\n\nREACCIONES:\n${reacciones}`;
  }
  if (comentarios?.trim()) {
    contextoCompleto += `\n\nCOMENTARIOS DE LA PUBLICACIÓN:\n${comentarios}`;
  }

  // Análisis con Groq
  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user",   content: `Analiza esta publicación política:\n\n${contextoCompleto}` },
    ],
    temperature: 0.3,
    max_tokens:  1000,
  });

  const raw = completion.choices[0]?.message?.content ?? "{}";
  try {
    const match  = raw.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(match?.[0] ?? "{}");
    return NextResponse.json({
      ...parsed,
      texto:      textoPublicacion,
      fuente,
      reacciones: reaccionesObj,
    });
  } catch {
    return NextResponse.json({ error: "Error procesando análisis" }, { status: 500 });
  }
}
