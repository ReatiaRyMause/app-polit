/**
 * Análisis de sentimiento léxico en español
 * Retorna un score de -1 (muy negativo) a +1 (muy positivo)
 * En Fase 3 esto se reemplaza por un LLM real
 */

const POSITIVOS = [
  "bien", "bueno", "excelente", "apoyo", "gracias", "progreso", "mejora",
  "solución", "logro", "éxito", "seguro", "tranquilo", "esperanza", "avance",
  "beneficio", "ayuda", "confianza", "satisfecho", "feliz", "positivo",
];

const NEGATIVOS = [
  "mal", "malo", "pésimo", "problema", "crisis", "falta", "escasez", "miedo",
  "inseguridad", "corrupción", "robo", "violencia", "enojo", "molesto",
  "terrible", "desastre", "fracaso", "mentira", "injusto", "abandono",
  "queja", "denuncia", "protesta", "harto", "cansado", "preocupa",
];

export function analyzeSentiment(text: string): number {
  const lower = text.toLowerCase();
  const words = lower.split(/\s+/);

  let score = 0;
  for (const word of words) {
    if (POSITIVOS.some((p) => word.includes(p))) score += 1;
    if (NEGATIVOS.some((n) => word.includes(n))) score -= 1;
  }

  // Normalizar entre -1 y 1
  const maxPossible = Math.max(words.length * 0.3, 1);
  return Math.max(-1, Math.min(1, score / maxPossible));
}

export function classifyZone(text: string): "URBANA" | "RURAL" | null {
  const lower = text.toLowerCase();

  const ruralTerms = ["ejido", "rancho", "campo", "cosecha", "siembra", "ganado",
    "comunidad", "ranchería", "parcela", "milpa", "fertilizante", "lluvia"];
  const urbanTerms = ["colonia", "avenida", "tráfico", "metro", "transporte",
    "renta", "departamento", "semáforo", "estacionamiento", "mall"];

  const ruralScore = ruralTerms.filter((t) => lower.includes(t)).length;
  const urbanScore = urbanTerms.filter((t) => lower.includes(t)).length;

  if (ruralScore > urbanScore) return "RURAL";
  if (urbanScore > ruralScore) return "URBANA";
  return null;
}
