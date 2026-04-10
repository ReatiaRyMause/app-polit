/**
 * Extrae datos de una publicación desde una captura de pantalla
 * usando Llama 4 Scout (visión) via Groq
 */
import { groq } from "@/lib/groq";

export interface ImagePostData {
  texto:       string;
  autor?:      string;
  reacciones?: Record<string, number>;
  comentarios: string[];
  red?:        string;
}

const VISION_PROMPT = `Analiza esta captura de pantalla de una publicación de red social.
Extrae TODA la información visible y responde ÚNICAMENTE con JSON válido:
{
  "red": "<Facebook|Instagram|TikTok|Twitter|otra>",
  "autor": "<nombre del autor o página>",
  "texto": "<texto completo de la publicación>",
  "reacciones": {
    "likes": <número o 0>,
    "loves": <número o 0>,
    "cares": <número o 0>,
    "hahas": <número o 0>,
    "wows": <número o 0>,
    "sads": <número o 0>,
    "angrys": <número o 0>,
    "shares": <número o 0>,
    "comments": <número o 0>,
    "views": <número o 0>
  },
  "comentarios": ["<comentario 1>", "<comentario 2>"]
}
Si no puedes leer un número exacto, usa 0. Si hay texto parcialmente visible, inclúyelo igual.
Para reacciones con emojis: 👍=likes, ❤️=loves, 🤗/💛=cares (me importa), 😂=hahas, 😮=wows, 😢=sads, 😡=angrys.`;

export async function extractFromImage(file: File): Promise<ImagePostData> {
  const bytes  = await file.arrayBuffer();
  const base64 = Buffer.from(bytes).toString("base64");
  const mime   = file.type || "image/png";

  const res = await groq.chat.completions.create({
    model: "meta-llama/llama-4-scout-17b-16e-instruct",
    messages: [{
      role: "user",
      content: [
        { type: "text", text: VISION_PROMPT },
        { type: "image_url", image_url: { url: `data:${mime};base64,${base64}` } },
      ] as any,
    }],
    temperature: 0.1,
    max_tokens:  800,
  });

  const raw = res.choices[0]?.message?.content ?? "{}";

  try {
    const match  = raw.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(match?.[0] ?? "{}");

    // Limpiar reacciones — convertir strings a números
    const reacciones: Record<string, number> = {};
    if (parsed.reacciones) {
      for (const [k, v] of Object.entries(parsed.reacciones)) {
        const num = typeof v === "number" ? v : parseInt(String(v).replace(/[^0-9]/g, "") || "0");
        if (num > 0) reacciones[k] = num;
      }
    }

    return {
      texto:       parsed.texto       ?? raw.slice(0, 500),
      autor:       parsed.autor       ?? undefined,
      red:         parsed.red         ?? undefined,
      reacciones:  Object.keys(reacciones).length > 0 ? reacciones : undefined,
      comentarios: Array.isArray(parsed.comentarios) ? parsed.comentarios.filter(Boolean) : [],
    };
  } catch {
    // Si falla el parse, devolver el texto crudo
    return { texto: raw.slice(0, 800), comentarios: [] };
  }
}
