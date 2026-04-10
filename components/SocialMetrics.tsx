import { db } from "@/lib/db";

const SOURCE_COLORS: Record<string, string> = {
  TWITTER:  "bg-sky-500",
  YOUTUBE:  "bg-red-500",
  NOTICIAS: "bg-orange-500",
  FACEBOOK: "bg-blue-600",
  REDDIT:   "bg-orange-700",
  OTRO:     "bg-gray-500",
};

export default async function SocialMetrics() {
  // Agrupar menciones por fuente en las últimas 24h
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const rows = await db.mencion.groupBy({
    by: ["fuente"],
    where: { fecha: { gte: since } },
    _count: { id: true },
    _avg: { sentimiento: true },
  });

  // Si no hay datos reales aún, mostrar placeholder
  const sources = rows.length > 0 ? rows : [
    { fuente: "TWITTER",  _count: { id: 0 }, _avg: { sentimiento: 0 } },
    { fuente: "YOUTUBE",  _count: { id: 0 }, _avg: { sentimiento: 0 } },
    { fuente: "NOTICIAS", _count: { id: 0 }, _avg: { sentimiento: 0 } },
  ];

  const maxMentions = Math.max(...sources.map((s) => s._count.id), 1);

  return (
    <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-gray-300">Fuentes Activas — Menciones últimas 24h</h2>
        {rows.length === 0 && (
          <span className="text-xs text-yellow-500 bg-yellow-950 px-2 py-1 rounded">
            Sin datos — ejecuta el pipeline
          </span>
        )}
      </div>
      <div className="space-y-3">
        {sources.map((s) => {
          const pct = Math.round((s._count.id / maxMentions) * 100);
          const sent = s._avg.sentimiento ?? 0;
          const sentColor = sent > 0.1 ? "text-green-400" : sent < -0.3 ? "text-red-400" : "text-yellow-400";
          const color = SOURCE_COLORS[s.fuente] ?? "bg-gray-500";

          return (
            <div key={s.fuente} className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full shrink-0 ${color}`} />
              <span className="text-xs text-gray-300 w-24 shrink-0">{s.fuente}</span>
              <div className="flex-1 bg-gray-800 rounded-full h-2">
                <div className={`h-2 rounded-full ${color}`} style={{ width: `${pct}%` }} />
              </div>
              <span className="text-xs text-gray-400 w-12 text-right">{s._count.id.toLocaleString()}</span>
              <span className={`text-xs w-14 text-right font-mono ${sentColor}`}>
                {sent > 0 ? "+" : ""}{sent.toFixed(2)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
