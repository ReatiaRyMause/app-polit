import { db } from "@/lib/db";
import { Brain, AlertTriangle } from "lucide-react";

const EMOCION_COLORS: Record<string, string> = {
  enojo:     "bg-red-100 text-red-700",
  miedo:     "bg-orange-100 text-orange-300",
  esperanza: "bg-green-100 text-green-700",
  cinismo:   "bg-purple-100 text-purple-300",
  neutral:   "bg-gray-100 text-gray-700",
};

const TEMA_COLORS: Record<string, string> = {
  seguridad:  "bg-red-100 text-red-700",
  economía:   "bg-yellow-100 text-yellow-700",
  agua:       "bg-blue-100 text-blue-700",
  transporte: "bg-orange-100 text-orange-300",
  salud:      "bg-green-100 text-green-700",
  educación:  "bg-indigo-100 text-indigo-700",
  otro:       "bg-gray-100 text-gray-600",
};

export default async function AIInsights() {
  const since = new Date(Date.now() - 48 * 60 * 60 * 1000);

  const [emociones, temas, astroCount, totalIA] = await Promise.all([
    db.mencion.groupBy({
      by: ["emocion"],
      where: { analizadoConIA: true, fecha: { gte: since }, emocion: { not: null } },
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
    }),
    db.mencion.groupBy({
      by: ["tema"],
      where: { analizadoConIA: true, fecha: { gte: since }, tema: { not: null } },
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
    }),
    db.mencion.count({ where: { esAstroturfing: true, fecha: { gte: since } } }),
    db.mencion.count({ where: { analizadoConIA: true } }),
  ]);

  return (
    <div className="bg-white rounded-xl p-5 border border-gray-200">
      <div className="flex items-center gap-2 mb-4">
        <Brain size={16} className="text-indigo-500" />
        <h2 className="text-sm font-semibold text-gray-700">Análisis IA — Últimas 48h</h2>
        <span className="ml-auto text-xs text-gray-400">{totalIA} menciones analizadas</span>
      </div>

      {totalIA === 0 ? (
        <p className="text-xs text-gray-400 text-center py-4">
          Ejecuta el pipeline para ver análisis de IA
        </p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Emociones */}
          <div>
            <p className="text-xs text-gray-400 mb-2">Emociones detectadas</p>
            <div className="flex flex-wrap gap-1.5">
              {emociones.map((e) => (
                <span
                  key={e.emocion}
                  className={`text-xs px-2 py-1 rounded-lg font-medium ${EMOCION_COLORS[e.emocion ?? "neutral"] ?? "bg-gray-100 text-gray-700"}`}
                >
                  {e.emocion} ({e._count.id})
                </span>
              ))}
            </div>
          </div>

          {/* Temas */}
          <div>
            <p className="text-xs text-gray-400 mb-2">Temas identificados</p>
            <div className="flex flex-wrap gap-1.5">
              {temas.map((t) => (
                <span
                  key={t.tema}
                  className={`text-xs px-2 py-1 rounded-lg font-medium ${TEMA_COLORS[t.tema ?? "otro"] ?? "bg-gray-100 text-gray-700"}`}
                >
                  {t.tema} ({t._count.id})
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Astroturfing */}
      {astroCount > 0 && (
        <div className="mt-4 flex items-center gap-2 bg-yellow-50 border border-yellow-200 rounded-lg px-3 py-2">
          <AlertTriangle size={14} className="text-yellow-600 shrink-0" />
          <p className="text-xs text-yellow-700">
            <span className="font-bold">{astroCount} menciones</span> marcadas como posible astroturfing por IA
          </p>
        </div>
      )}
    </div>
  );
}
