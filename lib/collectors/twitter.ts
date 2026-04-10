/**
 * Colector de X (Twitter) API v2
 * Busca tweets recientes por keyword y los normaliza
 */

export interface RawMention {
  fuente: "TWITTER" | "YOUTUBE" | "NOTICIAS" | "OTRO";
  texto: string;
  url?: string;
  fecha: Date;
}

export async function fetchTwitterMentions(keyword: string): Promise<RawMention[]> {
  const token = process.env.TWITTER_BEARER_TOKEN;
  if (!token) return []; // silencioso si no está configurado

  const query = encodeURIComponent(`${keyword} lang:es -is:retweet`);
  const url = `https://api.twitter.com/2/tweets/search/recent?query=${query}&max_results=20&tweet.fields=created_at,text`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    next: { revalidate: 0 },
  });

  if (res.status === 402) {
    // Créditos agotados — no es un error fatal, simplemente no hay datos
    console.warn(`Twitter: créditos agotados para "${keyword}"`);
    return [];
  }

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Twitter API error ${res.status}: ${err}`);
  }

  const data = await res.json();
  if (!data.data) return [];

  return data.data.map((tweet: any) => ({
    fuente: "TWITTER" as const,
    texto: tweet.text,
    url: `https://twitter.com/i/web/status/${tweet.id}`,
    fecha: new Date(tweet.created_at),
  }));
}
