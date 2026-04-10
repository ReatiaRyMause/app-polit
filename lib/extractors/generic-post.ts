/**
 * Extractor genérico para URLs públicas
 * Extrae meta tags OG, título, descripción y texto visible
 */
import * as cheerio from "cheerio";

export interface GenericPostData {
  texto: string;
  titulo?: string;
  descripcion?: string;
  imagen?: string;
  sitio?: string;
}

export async function extractGenericPost(url: string): Promise<GenericPostData | null> {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept-Language": "es-MX,es;q=0.9",
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) return null;
    const html = await res.text();
    const $    = cheerio.load(html);

    const titulo      = $('meta[property="og:title"]').attr("content")
                     ?? $("title").text()
                     ?? "";
    const descripcion = $('meta[property="og:description"]').attr("content")
                     ?? $('meta[name="description"]').attr("content")
                     ?? $('meta[name="twitter:description"]').attr("content")
                     ?? "";
    const imagen      = $('meta[property="og:image"]').attr("content") ?? undefined;
    const sitio       = $('meta[property="og:site_name"]').attr("content") ?? new URL(url).hostname;

    // Texto del body (párrafos y encabezados)
    const bodyText = $("article p, main p, .post-content p, h1, h2")
      .map((_, el) => $(el).text().trim())
      .get()
      .filter((t) => t.length > 20)
      .join("\n")
      .slice(0, 1000);

    const texto = [titulo, descripcion, bodyText].filter(Boolean).join("\n\n").slice(0, 1500);

    return { texto, titulo, descripcion, imagen, sitio };
  } catch {
    return null;
  }
}
