/**
 * Colector de YouTube Data API v3
 * Busca videos por keyword y extrae comentarios
 */
import type { RawMention } from "./twitter";

export async function fetchYoutubeMentions(keyword: string): Promise<RawMention[]> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) throw new Error("YOUTUBE_API_KEY no configurado");

  // 1. Buscar videos relevantes
  const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(keyword)}&type=video&relevanceLanguage=es&maxResults=3&key=${apiKey}`;

  const searchRes = await fetch(searchUrl, { next: { revalidate: 0 } });
  if (!searchRes.ok) throw new Error(`YouTube search error ${searchRes.status}`);

  const searchData = await searchRes.json();
  if (!searchData.items?.length) return [];

  const videoIds: string[] = searchData.items.map((item: any) => item.id.videoId);
  const mentions: RawMention[] = [];

  // 2. Obtener comentarios — solo 1 video para ser rápido
  for (const videoId of videoIds.slice(0, 1)) {
    const commentsUrl = `https://www.googleapis.com/youtube/v3/commentThreads?part=snippet&videoId=${videoId}&maxResults=5&key=${apiKey}`;
    const commentsRes = await fetch(commentsUrl, { next: { revalidate: 0 } });
  if (!commentsRes.ok) continue;

    const commentsData = await commentsRes.json();
    if (!commentsData.items) continue;

    for (const item of commentsData.items) {
      const comment = item.snippet.topLevelComment.snippet;
      mentions.push({
        fuente: "YOUTUBE",
        texto: comment.textDisplay,
        url: `https://www.youtube.com/watch?v=${videoId}`,
        fecha: new Date(comment.publishedAt),
      });
    }
  }

  return mentions;
}
