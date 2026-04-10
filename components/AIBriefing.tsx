"use client";

import { useState } from "react";
import { Sparkles, Loader2, RefreshCw, AlertTriangle, Target, MessageSquare, Zap } from "lucide-react";

interface BriefingData {
  resumen: string;
  temasCalientes: string[];
  recomendaciones: string[];
  discursoSugerido: string;
  alertas: string[];
}

export default function AIBriefing() {
  const [briefing, setBriefing] = useState<BriefingData | null>(null);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");

  async function generate() {
    setLoading(true);
    setError("");
    const res = await fetch("/api/ai/briefing");
    const data = await res.json();
    if (!res.ok) setError(data.error ?? "Error generando briefing");
    else setBriefing(data);
    setLoading(false);
  }

  return (
    <div className="bg-gray-900 rounded-xl p-5 border border-indigo-900">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-indigo-400" />
          <h2 className="text-sm font-semibold text-white">Briefing Estratégico IA</h2>
        </div>
        <button
          onClick={generate}
          disabled={loading}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs px-3 py-2 rounded-lg transition-colors"
        >
          {loading ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
          {loading ? "Generando..." : briefing ? "Regenerar" : "Generar briefing"}
        </button>
      </div>

      {error && (
        <div className="bg-red-950 border border-red-800 rounded-lg px-3 py-2 text-xs text-red-300 mb-3">
          {error}
        </div>
      )}

      {!briefing && !loading && (
        <p className="text-xs text-gray-500 text-center py-6">
          Genera un briefing estratégico basado en los datos de social listening de las últimas 24h.
        </p>
      )}

      {loading && (
        <div className="flex flex-col items-center justify-center py-4 gap-2">
          <Loader2 size={20} className="animate-spin text-indigo-400" />
          <p className="text-xs text-gray-400">Recolectando y analizando con IA... puede tomar hasta 40 segundos</p>
          <div className="w-full bg-gray-800 rounded-full h-1 mt-1 overflow-hidden">
            <div className="h-1 bg-indigo-600 rounded-full animate-pulse w-3/4" />
          </div>
        </div>
      )}

      {briefing && !loading && (
        <div className="space-y-4">
          {/* Resumen */}
          <div className="bg-gray-800 rounded-lg p-4">
            <p className="text-xs text-gray-400 mb-1">Situación actual</p>
            <p className="text-sm text-gray-200 leading-relaxed">{briefing.resumen}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Temas calientes */}
            <div className="bg-gray-800 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Zap size={13} className="text-yellow-400" />
                <p className="text-xs font-semibold text-gray-300">Temas calientes</p>
              </div>
              <ul className="space-y-1.5">
                {briefing.temasCalientes.map((t, i) => (
                  <li key={i} className="flex items-center gap-2 text-xs text-gray-300">
                    <span className="w-4 h-4 rounded-full bg-yellow-900 text-yellow-300 flex items-center justify-center text-xs font-bold shrink-0">
                      {i + 1}
                    </span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>

            {/* Recomendaciones */}
            <div className="bg-gray-800 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Target size={13} className="text-green-400" />
                <p className="text-xs font-semibold text-gray-300">Acciones recomendadas</p>
              </div>
              <ul className="space-y-1.5">
                {briefing.recomendaciones.map((r, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-gray-300">
                    <span className="text-green-400 mt-0.5 shrink-0">→</span>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Discurso sugerido */}
          {briefing.discursoSugerido && (
            <div className="bg-indigo-950 border border-indigo-800 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <MessageSquare size={13} className="text-indigo-400" />
                <p className="text-xs font-semibold text-indigo-300">Discurso sugerido</p>
              </div>
              <p className="text-sm text-gray-300 leading-relaxed italic">"{briefing.discursoSugerido}"</p>
            </div>
          )}

          {/* Alertas estratégicas */}
          {briefing.alertas.length > 0 && (
            <div className="bg-red-950 border border-red-900 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle size={13} className="text-red-400" />
                <p className="text-xs font-semibold text-red-300">Alertas estratégicas</p>
              </div>
              <ul className="space-y-1">
                {briefing.alertas.map((a, i) => (
                  <li key={i} className="text-xs text-red-300 flex items-start gap-2">
                    <span className="shrink-0">⚠</span>{a}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
