/**
 * Extrae datos de un video de YouTube usando YouTube Data API v3
 * Requiere YOUTUBE_API_KEY
 */
export interface YouTubePostData {
  texto: string;
  reacciones: {
    likes: number;
    views: number;
    comments: number;
    favorites: number;
  };
  comentarios: string[];
  autor: string;
  fecha: string;
  thumbnail?: string;
}

function extractVideoId(url: string): string | null {
  const patterns = [
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtu\.be\/([^?]+)/,
    /youtube\.com\/embed\/([^?]+)/,
    /youtube\.com\/shorts\/([^?]+)/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

export async function extractYouTubePost(url: string): Promise<YouTubePostData | null> {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) return null;

  const videoId = extractVideoId(url);
  if (!videoId) return null;

  // Datos del video
  const videoUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${videoId}&key=${apiKey}`;
  const res = await fetch(videoUrl, { next: { revalidate: 0 } });
  if (!res.ok) return null;

  const data = await res.json();
  const item = data.items?.[0];
  if (!item) return null;

  const stats   = item.statistics ?? {};
  const snippet = item.snippet    ?? {};

  // Comentarios
  const commentsUrl = `https://www.googleapis.com/youtube/v3/commentThreads?part=snippet&videoId=${videoId}&maxResults=15&order=relevance&key=${apiKey}`;
  let comentarios: string[] = [];

  const commentsRes = await fetch(commentsUrl, { next: { revalidate: 0 } });
  if (commentsRes.ok) {
    const commentsData = await commentsRes.json();
    comentarios = (commentsData.items ?? [])
      .map((c: any) => c.snippet?.topLevelComment?.snippet?.textDisplay as string)
      .filter(Boolean)
      .slice(0, 10);
  }

  return {
    texto: `${snippet.title ?? ""}\n\n${snippet.description?.slice(0, 500) ?? ""}`.trim(),
    reacciones: {
      likes:     parseInt(stats.likeCount     ?? "0"),
      views:     parseInt(stats.viewCount     ?? "0"),
      comments:  parseInt(stats.commentCount  ?? "0"),
      favorites: parseInt(stats.favoriteCount ?? "0"),
    },
    comentarios,
    autor:     snippet.channelTitle ?? "Desconocido",
    fecha:     snippet.publishedAt  ?? "",
    thumbnail: snippet.thumbnails?.medium?.url,
  };
}
