/**
 * Extrae datos de un tweet usando X API v2
 * Requiere TWITTER_BEARER_TOKEN
 */
export interface TwitterPostData {
  texto: string;
  reacciones: {
    likes: number;
    retweets: number;
    replies: number;
    quotes: number;
    bookmarks: number;
  };
  comentarios: string[];
  autor: string;
  fecha: string;
}

function extractTweetId(url: string): string | null {
  const match = url.match(/(?:twitter\.com|x\.com)\/\w+\/status\/(\d+)/);
  return match?.[1] ?? null;
}

export async function extractTwitterPost(url: string): Promise<TwitterPostData | null> {
  const token = process.env.TWITTER_BEARER_TOKEN;
  if (!token) return null;

  const tweetId = extractTweetId(url);
  if (!tweetId) return null;

  // Obtener tweet con métricas públicas
  const tweetUrl = `https://api.twitter.com/2/tweets/${tweetId}?tweet.fields=public_metrics,created_at,author_id&expansions=author_id&user.fields=name,username`;

  const res = await fetch(tweetUrl, {
    headers: { Authorization: `Bearer ${token}` },
    next: { revalidate: 0 },
  });

  if (!res.ok) return null;
  const data = await res.json();
  if (!data.data) return null;

  const metrics = data.data.public_metrics ?? {};
  const autor   = data.includes?.users?.[0]?.name ?? "Desconocido";

  // Obtener replies recientes
  const repliesUrl = `https://api.twitter.com/2/tweets/search/recent?query=conversation_id:${tweetId}&max_results=10&tweet.fields=text`;
  let comentarios: string[] = [];

  const repliesRes = await fetch(repliesUrl, {
    headers: { Authorization: `Bearer ${token}` },
    next: { revalidate: 0 },
  });

  if (repliesRes.ok) {
    const repliesData = await repliesRes.json();
    comentarios = (repliesData.data ?? [])
      .map((t: any) => t.text as string)
      .filter((t: string) => !t.startsWith("RT "))
      .slice(0, 10);
  }

  return {
    texto:      data.data.text,
    reacciones: {
      likes:     metrics.like_count     ?? 0,
      retweets:  metrics.retweet_count  ?? 0,
      replies:   metrics.reply_count    ?? 0,
      quotes:    metrics.quote_count    ?? 0,
      bookmarks: metrics.bookmark_count ?? 0,
    },
    comentarios,
    autor,
    fecha: data.data.created_at ?? "",
  };
}
