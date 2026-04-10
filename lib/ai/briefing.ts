/**
 * Generador de briefings estratégicos con Groq
 * Convierte datos de menciones en inteligencia accionable
 */
import { groq } from "@/lib/groq";
import { db } from "@/lib/db";

export interface BriefingData {
  resumen: string;
  temasCalientes: string[];
  recomendaciones: string[];
  discursoSugerido: string;
  alertas: string[];
}

export async function generateBriefing(candidatoNombre: string): Promise<BriefingData> {
  // Recopilar datos recientes de la DB
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const [menciones, keywords, alertas] = await Promise.all([
    db.mencion.findMany({
      where: { fecha: { gte: since } },
      orderBy: { sentimiento: "asc" },
      take: 30,
      include: { keyword: { select: { palabra: true } } },
    }),
    db.keyword.findMany({ where: { activa: true }, orderBy: { urgencia: "desc" }, take: 5 }),
    db.alerta.findMany({ where: { resuelta: false }, take: 5 }),
  ]);

  const sentimientoPromedio = menciones.length > 0
    ? menciones.reduce((s, m) => s + m.sentimiento, 0) / menciones.length
    : 0;

  const contexto = `
Candidato: ${candidatoNombre}
Fecha: ${new Date().toLocaleDateString("es-MX")}
Menciones analizadas (últimas 24h): ${menciones.length}
Sentimiento promedio: ${sentimientoPromedio.toFixed(2)} (-1 muy negativo, +1 muy positivo)

Keywords más urgentes:
${keywords.map((k) => `- "${k.palabra}" (urgencia: ${k.urgencia}/10, zona: ${k.zona})`).join("\n")}

Alertas activas:
${alertas.map((a) => `- [${a.nivel}] ${a.titulo}: ${a.desc}`).join("\n")}

Muestra de menciones más negativas:
${menciones.slice(0, 5).map((m) => `- [${m.keyword.palabra}] "${m.texto.slice(0, 100)}..."`).join("\n")}
  `.trim();

  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      {
        role: "system",
        content: `Eres un estratega político experto en campañas electorales mexicanas.
Basándote en los datos de opinión pública y social listening proporcionados, genera un briefing estratégico.
Responde ÚNICAMENTE con JSON válido con esta estructura:
{
  "resumen": "<párrafo de 2-3 oraciones sobre el estado actual>",
  "temasCalientes": ["<tema1>", "<tema2>", "<tema3>"],
  "recomendaciones": ["<acción concreta 1>", "<acción concreta 2>", "<acción concreta 3>"],
  "discursoSugerido": "<párrafo de discurso adaptado a los temas urgentes>",
  "alertas": ["<alerta estratégica 1>", "<alerta estratégica 2>"]
}`,
      },
      { role: "user", content: contexto },
    ],
    temperature: 0.4,
    max_tokens: 800,
  });

  const raw = completion.choices[0]?.message?.content ?? "{}";

  try {
    const match = raw.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(match?.[0] ?? "{}");
    return {
      resumen:          parsed.resumen          ?? "Sin datos suficientes para generar briefing.",
      temasCalientes:   parsed.temasCalientes   ?? [],
      recomendaciones:  parsed.recomendaciones  ?? [],
      discursoSugerido: parsed.discursoSugerido ?? "",
      alertas:          parsed.alertas          ?? [],
    };
  } catch {
    return {
      resumen: "Error al generar briefing.",
      temasCalientes: [],
      recomendaciones: [],
      discursoSugerido: "",
      alertas: [],
    };
  }
}
