/**
 * Colector via SerpApi
 * - Google News: noticias locales por keyword
 * - Google Trends: volumen de búsqueda por región
 */
import type { RawMention } from "./twitter";

export async function fetchNewsMentions(keyword: string): Promise<RawMention[]> {
  const apiKey = process.env.SERPAPI_KEY;
  if (!apiKey) throw new Error("SERPAPI_KEY no configurado");

  const url = `https://serpapi.com/search.json?engine=google_news&q=${encodeURIComponent(keyword)}&hl=es&gl=mx&api_key=${apiKey}`;

  const res = await fetch(url, { next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`SerpApi error ${res.status}`);

  const data = await res.json();
  const articles = data.news_results ?? [];

  return articles.slice(0, 5).map((article: any) => ({
    fuente: "NOTICIAS" as const,
    texto: `${article.title}. ${article.snippet ?? ""}`.trim(),
    url: article.link,
    fecha: article.date ? new Date(article.date) : new Date(),
  }));
}

export interface TrendPoint {
  fecha: string;
  valor: number;
}

export async function fetchGoogleTrends(keyword: string, geo = "MX"): Promise<TrendPoint[]> {
  const apiKey = process.env.SERPAPI_KEY;
  if (!apiKey) throw new Error("SERPAPI_KEY no configurado");

  const url = `https://serpapi.com/search.json?engine=google_trends&q=${encodeURIComponent(keyword)}&geo=${geo}&data_type=TIMESERIES&api_key=${apiKey}`;

  const res = await fetch(url, { next: { revalidate: 0 } });
  if (!res.ok) throw new Error(`SerpApi trends error ${res.status}`);

  const data = await res.json();
  const timeline = data.interest_over_time?.timeline_data ?? [];

  return timeline.map((point: any) => ({
    fecha: point.date,
    valor: point.values?.[0]?.extracted_value ?? 0,
  }));
}
