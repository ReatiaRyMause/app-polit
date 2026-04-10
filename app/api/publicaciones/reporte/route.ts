import { auth } from "@/auth";
import { groq } from "@/lib/groq";
import { NextRequest, NextResponse } from "next/server";
import { extractTwitterPost } from "@/lib/extractors/twitter-post";
import { extractYouTubePost } from "@/lib/extractors/youtube-post";
import { extractGenericPost } from "@/lib/extractors/generic-post";
import { extractFromImage } from "@/lib/extractors/image-post";

export interface PublicacionFicha {
  id:          string;
  titulo:      string;
  fecha?:      string;
  urls:        string[];
  imagenes:    string[];
  comentarios: string;
  reacciones?: Record<string, number>;
}

export interface PublicacionAnalizada {
  id:               string;
  titulo:           string;
  fecha?:           string;
  textoExtraido:    string;
  fuentes:          string[];
  // Métricas base
  sentimiento:      number;
  emocionPrincipal: string;
  emociones:        { nombre: string; porcentaje: number }[];
  temas:            string[];
  puntuacion:       number;
  alcance:          string;
  audienciaObjetivo: string;
  // Análisis profundo
  mensajeClave:     string;
  narrativa:        string;
  tonoComunicacion: string;
  llamadaAccion:    string;
  // Fortalezas y debilidades
  fortalezas:       string[];
  debilidades:      string[];
  oportunidades:    string[];
  riesgos:          string[];
  // Recomendaciones detalladas
  recomendaciones:  { titulo: string; descripcion: string; impacto: string }[];
  // Comentarios
  analisisComentarios?: string;
  sentimientoComentarios?: number;
  temasComentarios?: string[];
}

export interface ReporteSemanal {
  periodo:              string;
  totalPublicaciones:   number;
  publicaciones:        PublicacionAnalizada[];
  sentimientoPromedio:  number;
  mejorPublicacion:     string;
  peorPublicacion:      string;
  temasDestacados:      string[];
  resumenEjecutivo:     string;
  // Análisis de la semana
  narrativaDominante:   string;
  audienciaPrincipal:   string;
  tonoGeneral:          string;
  // FODA semanal
  logros:               string[];
  areasDesMejora:       string[];
  oportunidadesSemana:  string[];
  riesgosSemana:        string[];
  // Estrategia
  estrategiaProxSemana: string[];
  mensajesClave:        string[];
  contenidoRecomendado: string[];
  // Métricas
  publicacionMasAlcance:  string;
  temasMasNegativo:       string[];
  patronesDetectados:     string[];
  puntuacionGeneral:      number;
}

const PROMPT_ANALISIS = `Eres un estratega político experto en comunicación digital y marketing político.
Analiza esta publicación en profundidad y responde ÚNICAMENTE con JSON válido:
{
  "sentimiento": <-1.0 a 1.0>,
  "emocionPrincipal": "<enojo|miedo|esperanza|orgullo|cinismo|neutral>",
  "emociones": [{"nombre":"<emocion>","porcentaje":<0-100>}],
  "temas": ["<tema1>","<tema2>","<tema3>"],
  "puntuacion": <1-10>,
  "alcance": "<bajo|medio|alto|viral>",
  "audienciaObjetivo": "<descripción detallada del segmento al que apela: edad, zona, preocupaciones>",
  "mensajeClave": "<el mensaje central en una oración clara>",
  "narrativa": "<análisis de la narrativa usada: qué historia cuenta, qué emociones activa>",
  "tonoComunicacion": "<formal|informal|emotivo|informativo|confrontacional|inspirador>",
  "llamadaAccion": "<qué acción busca provocar en la audiencia>",
  "fortalezas": ["<fortaleza concreta y específica>","<fortaleza>","<fortaleza>"],
  "debilidades": ["<debilidad concreta>","<debilidad>"],
  "oportunidades": ["<oportunidad estratégica que abre esta publicación>"],
  "riesgos": ["<riesgo político o de imagen que representa>"],
  "recomendaciones": [
    {"titulo":"<nombre corto>","descripcion":"<explicación detallada de cómo mejorar>","impacto":"<alto|medio|bajo>"},
    {"titulo":"<nombre corto>","descripcion":"<explicación>","impacto":"<alto|medio|bajo>"},
    {"titulo":"<nombre corto>","descripcion":"<explicación>","impacto":"<alto|medio|bajo>"}
  ],
  "analisisComentarios": "<síntesis del sentimiento y temas en los comentarios si los hay>",
  "sentimientoComentarios": <-1.0 a 1.0 o null>,
  "temasComentarios": ["<tema en comentarios>"]
}
Sé específico y accionable. Mínimo 3 fortalezas, 2 debilidades, 1 oportunidad, 1 riesgo y 3 recomendaciones.`;

async function extraerContenido(ficha: PublicacionFicha): Promise<{ texto: string; fuentes: string[] }> {
  const partes: string[] = [];
  const fuentes: string[] = [];

  for (const url of ficha.urls) {
    try {
      if (/twitter\.com|x\.com/i.test(url)) {
        const d = await extractTwitterPost(url);
        if (d) { partes.push(d.texto); fuentes.push("X/Twitter"); }
      } else if (/youtube\.com|youtu\.be/i.test(url)) {
        const d = await extractYouTubePost(url);
        if (d) { partes.push(d.texto); fuentes.push("YouTube"); }
      } else {
        const d = await extractGenericPost(url);
        if (d) { partes.push(d.texto); fuentes.push(new URL(url).hostname); }
      }
    } catch { /* ignorar */ }
  }

  for (const imgData of ficha.imagenes) {
    try {
      const blob = await fetch(imgData).then((r) => r.blob());
      const file = new File([blob], "img.png", { type: blob.type || "image/png" });
      const d = await extractFromImage(file);
      if (d.texto) { partes.push(d.texto); fuentes.push(d.red ?? "imagen"); }
    } catch { /* ignorar */ }
  }

  if (ficha.comentarios.trim()) {
    partes.push(`COMENTARIOS:\n${ficha.comentarios}`);
  }

  if (ficha.reacciones && Object.keys(ficha.reacciones).length > 0) {
    const reacStr = Object.entries(ficha.reacciones).map(([k, v]) => `${k}: ${v}`).join(", ");
    partes.push(`REACCIONES: ${reacStr}`);
  }

  const texto = partes.join("\n\n").slice(0, 2500) || ficha.titulo;
  return { texto, fuentes: [...new Set(fuentes)] };
}

async function analizarPublicacion(texto: string): Promise<Omit<PublicacionAnalizada, "id" | "titulo" | "fecha" | "textoExtraido" | "fuentes">> {
  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: PROMPT_ANALISIS },
      { role: "user",   content: `Analiza esta publicación política:\n\n${texto.slice(0, 1500)}` },
    ],
    temperature: 0.3,
    max_tokens:  1200,
  });

  const raw = completion.choices[0]?.message?.content ?? "{}";
  try {
    const match  = raw.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(match?.[0] ?? "{}");
    return {
      sentimiento:             parsed.sentimiento             ?? 0,
      emocionPrincipal:        parsed.emocionPrincipal        ?? "neutral",
      emociones:               parsed.emociones               ?? [],
      temas:                   parsed.temas                   ?? [],
      puntuacion:              parsed.puntuacion              ?? 5,
      alcance:                 parsed.alcance                 ?? "medio",
      audienciaObjetivo:       parsed.audienciaObjetivo       ?? "",
      mensajeClave:            parsed.mensajeClave            ?? "",
      narrativa:               parsed.narrativa               ?? "",
      tonoComunicacion:        parsed.tonoComunicacion        ?? "neutral",
      llamadaAccion:           parsed.llamadaAccion           ?? "",
      fortalezas:              parsed.fortalezas              ?? [],
      debilidades:             parsed.debilidades             ?? [],
      oportunidades:           parsed.oportunidades           ?? [],
      riesgos:                 parsed.riesgos                 ?? [],
      recomendaciones:         parsed.recomendaciones         ?? [],
      analisisComentarios:     parsed.analisisComentarios     ?? "",
      sentimientoComentarios:  parsed.sentimientoComentarios  ?? null,
      temasComentarios:        parsed.temasComentarios        ?? [],
    };
  } catch {
    return {
      sentimiento: 0, emocionPrincipal: "neutral", emociones: [], temas: [],
      puntuacion: 5, alcance: "medio", audienciaObjetivo: "", mensajeClave: "",
      narrativa: "", tonoComunicacion: "neutral", llamadaAccion: "",
      fortalezas: [], debilidades: [], oportunidades: [], riesgos: [],
      recomendaciones: [], analisisComentarios: "", sentimientoComentarios: null, temasComentarios: [],
    };
  }
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { fichas, periodo }: { fichas: PublicacionFicha[]; periodo: string } = await req.json();
  if (!fichas?.length) return NextResponse.json({ error: "Sin publicaciones" }, { status: 400 });

  const publicaciones: PublicacionAnalizada[] = await Promise.all(
    fichas.map(async (ficha) => {
      const { texto, fuentes } = await extraerContenido(ficha);
      const analisis = await analizarPublicacion(texto);
      return { id: ficha.id, titulo: ficha.titulo, fecha: ficha.fecha, textoExtraido: texto, fuentes, ...analisis };
    })
  );

  const resumenPubs = publicaciones.map((p, i) =>
    `${i + 1}. "${p.titulo}" — puntuación ${p.puntuacion}/10, sentimiento ${p.sentimiento.toFixed(2)}, alcance: ${p.alcance}, temas: ${p.temas.join(", ")}`
  ).join("\n");

  const sentPromedio = publicaciones.reduce((s, p) => s + p.sentimiento, 0) / publicaciones.length;
  const mejor = [...publicaciones].sort((a, b) => b.puntuacion - a.puntuacion)[0];

  const reporteCompletion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      {
        role: "system",
        content: `Eres un estratega político experto en comunicación digital. Genera un reporte ejecutivo semanal detallado y específico basado en el análisis de publicaciones. Responde ÚNICAMENTE con JSON válido:
{
  "temasDestacados": ["<tema específico>"],
  "resumenEjecutivo": "<párrafo de 4-5 oraciones que describa el desempeño de la semana, qué funcionó, qué no, y el estado general de la comunicación>",
  "narrativaDominante": "<descripción de la narrativa o historia que dominó la comunicación esta semana>",
  "audienciaPrincipal": "<descripción detallada del segmento de audiencia que más respondió esta semana>",
  "tonoGeneral": "<análisis del tono predominante en las publicaciones y cómo fue recibido>",
  "logros": ["<logro concreto y específico con datos>","<logro>","<logro>"],
  "areasDesMejora": ["<área específica con explicación de por qué mejorar>","<área>","<área>"],
  "oportunidadesSemana": ["<oportunidad estratégica identificada en los datos>","<oportunidad>"],
  "riesgosSemana": ["<riesgo político o de imagen detectado>","<riesgo>"],
  "estrategiaProxSemana": ["<acción concreta y específica para la próxima semana>","<acción>","<acción>","<acción>"],
  "mensajesClave": ["<mensaje que debe reforzarse la próxima semana>","<mensaje>"],
  "contenidoRecomendado": ["<tipo de contenido específico que se recomienda crear>","<contenido>","<contenido>"],
  "publicacionMasAlcance": "<título de la publicación con mayor potencial de alcance y por qué>",
  "temasMasNegativo": ["<tema que generó más sentimiento negativo>"],
  "patronesDetectados": ["<patrón de comportamiento de la audiencia detectado>","<patrón>"],
  "puntuacionGeneral": <1-10>
}
Sé muy específico. Usa los datos reales de las publicaciones. Mínimo 3 elementos en cada array.`,
      },
      {
        role: "user",
        content: `Periodo: ${periodo}
Sentimiento promedio: ${sentPromedio.toFixed(2)}
Total publicaciones: ${publicaciones.length}
Mejor puntuación: ${mejor?.puntuacion}/10 ("${mejor?.titulo}")

Detalle de publicaciones:
${resumenPubs}

Temas más frecuentes: ${[...new Set(publicaciones.flatMap(p => p.temas))].slice(0, 8).join(", ")}
Emociones predominantes: ${[...new Set(publicaciones.map(p => p.emocionPrincipal))].join(", ")}
Alcances: ${publicaciones.map(p => `${p.titulo}: ${p.alcance}`).join(", ")}`,
      },
    ],
    temperature: 0.3,
    max_tokens:  1200,
  });

  const rawReporte = reporteCompletion.choices[0]?.message?.content ?? "{}";
  let reporteData: any = {};
  try {
    const match = rawReporte.match(/\{[\s\S]*\}/);
    reporteData = JSON.parse(match?.[0] ?? "{}");
  } catch { /* ignorar */ }

  const reporte: ReporteSemanal = {
    periodo,
    totalPublicaciones:   publicaciones.length,
    publicaciones,
    sentimientoPromedio:  sentPromedio,
    mejorPublicacion:     mejor?.titulo ?? "",
    peorPublicacion:      [...publicaciones].sort((a, b) => a.puntuacion - b.puntuacion)[0]?.titulo ?? "",
    temasDestacados:      reporteData.temasDestacados      ?? [],
    resumenEjecutivo:     reporteData.resumenEjecutivo      ?? "",
    narrativaDominante:   reporteData.narrativaDominante    ?? "",
    audienciaPrincipal:   reporteData.audienciaPrincipal    ?? "",
    tonoGeneral:          reporteData.tonoGeneral           ?? "",
    logros:               reporteData.logros               ?? [],
    areasDesMejora:       reporteData.areasDesMejora        ?? [],
    oportunidadesSemana:  reporteData.oportunidadesSemana   ?? [],
    riesgosSemana:        reporteData.riesgosSemana         ?? [],
    estrategiaProxSemana: reporteData.estrategiaProxSemana ?? [],
    mensajesClave:        reporteData.mensajesClave         ?? [],
    contenidoRecomendado: reporteData.contenidoRecomendado  ?? [],
    publicacionMasAlcance: reporteData.publicacionMasAlcance ?? "",
    temasMasNegativo:     reporteData.temasMasNegativo      ?? [],
    patronesDetectados:   reporteData.patronesDetectados    ?? [],
    puntuacionGeneral:    reporteData.puntuacionGeneral     ?? 5,
  };

  return NextResponse.json(reporte);
}
