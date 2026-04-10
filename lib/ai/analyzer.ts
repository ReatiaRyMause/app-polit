/**
 * Analizador de IA con Groq (Llama 3)
 * Reemplaza el análisis léxico de la Fase 2
 */
import { groq } from "@/lib/groq";

export interface AnalysisResult {
  sentimiento: number;       // -1 a 1
  emocion: string;           // enojo | miedo | esperanza | cinismo | neutral
  tema: string;              // seguridad | economía | salud | agua | transporte | otro
  zona: "URBANA" | "RURAL" | "MIXTA" | null;
  resumen: string;           // 1 oración
  esAstroturfing: boolean;
}

const SYSTEM_PROMPT = `Eres un analista político experto en opinión pública mexicana.
Analiza el texto y responde ÚNICAMENTE con un JSON válido con esta estructura exacta:
{
  "sentimiento": <número entre -1.0 y 1.0>,
  "emocion": "<enojo|miedo|esperanza|cinismo|neutral>",
  "tema": "<seguridad|economía|salud|agua|transporte|educación|otro>",
  "zona": "<URBANA|RURAL|MIXTA|null>",
  "resumen": "<una oración de máximo 15 palabras>",
  "esAstroturfing": <true|false>
}
Para esAstroturfing: true si el texto parece generado por bot, tiene sintaxis repetitiva o es propaganda coordinada.
Para zona: RURAL si menciona ejidos, ranchos, campo, cosecha. URBANA si menciona colonias, tráfico, metro. null si no es claro.`;

export async function analyzeText(texto: string): Promise<AnalysisResult> {
  const completion = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: `Analiza este texto: "${texto.slice(0, 500)}"` },
    ],
    temperature: 0.1,
    max_tokens: 200,
  });

  const raw = completion.choices[0]?.message?.content ?? "{}";

  try {
    // Extraer JSON aunque venga con texto extra
    const match = raw.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(match?.[0] ?? "{}");

    return {
      sentimiento:   Math.max(-1, Math.min(1, parsed.sentimiento ?? 0)),
      emocion:       parsed.emocion    ?? "neutral",
      tema:          parsed.tema       ?? "otro",
      zona:          (parsed.zona && parsed.zona !== "null") ? parsed.zona : null,
      resumen:       parsed.resumen    ?? "",
      esAstroturfing: parsed.esAstroturfing ?? false,
    };
  } catch {
    return { sentimiento: 0, emocion: "neutral", tema: "otro", zona: null, resumen: "", esAstroturfing: false };
  }
}

export async function analyzeBatch(textos: string[]): Promise<AnalysisResult[]> {
  if (textos.length === 0) return [];

  // Mandamos todos los textos en UN solo prompt — mucho más rápido
  const numbered = textos
    .map((t, i) => `[${i + 1}] "${t.slice(0, 200)}"`)
    .join("\n");

  const completion = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [
      {
        role: "system",
        content: `Eres un analista político experto en opinión pública mexicana.
Analiza cada texto numerado y responde ÚNICAMENTE con un array JSON válido.
Cada elemento debe tener exactamente esta estructura:
{"sentimiento":<-1.0 a 1.0>,"emocion":"<enojo|miedo|esperanza|cinismo|neutral>","tema":"<seguridad|economía|salud|agua|transporte|educación|otro>","zona":"<URBANA|RURAL|MIXTA|null>","resumen":"<máx 10 palabras>","esAstroturfing":<true|false>}
Responde solo el array JSON, sin texto adicional.`,
      },
      {
        role: "user",
        content: `Analiza estos ${textos.length} textos:\n${numbered}`,
      },
    ],
    temperature: 0.1,
    max_tokens: Math.min(200 * textos.length, 4000),
  });

  const raw = completion.choices[0]?.message?.content ?? "[]";

  try {
    const match = raw.match(/\[[\s\S]*\]/);
    const parsed: any[] = JSON.parse(match?.[0] ?? "[]");

    return textos.map((_, i) => {
      const p = parsed[i] ?? {};
      return {
        sentimiento:    Math.max(-1, Math.min(1, p.sentimiento ?? 0)),
        emocion:        p.emocion        ?? "neutral",
        tema:           p.tema           ?? "otro",
        zona:           (p.zona && p.zona !== "null") ? p.zona : null,
        resumen:        p.resumen        ?? "",
        esAstroturfing: p.esAstroturfing ?? false,
      };
    });
  } catch {
    // Si falla el parse, fallback a neutral para todos
    return textos.map(() => ({
      sentimiento: 0, emocion: "neutral", tema: "otro",
      zona: null, resumen: "", esAstroturfing: false,
    }));
  }
}
