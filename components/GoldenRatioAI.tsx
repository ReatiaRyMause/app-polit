"use client";

import { useState } from "react";
import { Sparkles, Loader2, RefreshCw, Target, Database, Zap } from "lucide-react";

interface GoldenItem {
  macro: string; micro: string;
  estrategia: string; segmento: string; urgencia: number;
}

import type { GeoFilterValue } from "./GeoFilter";

export default function GoldenRatioAI({ geo }: { geo?: GeoFilterValue }) {
  const [items,   setItems]   = useState<GoldenItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  async function generate() {
    setLoading(true); setError("");
    const params = new URLSearchParams();
    if (geo?.estado)    params.set("estado",    geo.estado);
    if (geo?.municipio) params.set("municipio", geo.municipio);
    if (geo?.ciudad)    params.set("ciudad",    geo.ciudad);
    const res = await fetch(`/api/ai/golden-ratio?${params}`);
    if (res.ok) setItems(await res.json());
    else setError("Error generando estrategias");
    setLoading(false);
  }

  return (
    <div className="bg-gray-900 rounded-xl p-5 border border-indigo-900">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles size={15} className="text-indigo-400" />
          <div>
            <h2 className="text-sm font-semibold text-white">Golden Ratio — Triangulación IA</h2>
            <p className="text-xs text-gray-500">Macro + Micro = Estrategia accionable generada con datos reales</p>
          </div>
        </div>
        <button onClick={generate} disabled={loading}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs px-3 py-2 rounded-lg transition-colors">
          {loading ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
          {loading ? "Analizando..." : items.length ? "Regenerar" : "Generar estrategias"}
        </button>
      </div>

      {error && <p className="text-xs text-red-400 mb-3">{error}</p>}

      {!items.length && !loading && (
        <p className="text-xs text-gray-500 text-center py-6">
          Genera estrategias de microsegmentación basadas en los datos reales del sistema.
        </p>
      )}

      {loading && (
        <div className="flex items-center justify-center py-8 gap-2">
          <Loader2 size={20} className="animate-spin text-indigo-400" />
          <p className="text-xs text-gray-400">Cruzando datos con IA...</p>
        </div>
      )}

      {items.length > 0 && !loading && (
        <div className="space-y-3">
          {items.map((item, i) => (
            <div key={i} className="bg-gray-800 rounded-xl p-4 border border-gray-700">
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-3">
                {/* Macro */}
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-blue-400 font-medium">
                    <Database size={11} /> Macro dato
                  </div>
                  <p className="text-xs text-blue-300 leading-relaxed">{item.macro}</p>
                </div>
                {/* Micro */}
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-yellow-400 font-medium">
                    <Zap size={11} /> Micro dato
                  </div>
                  <p className="text-xs text-yellow-300 leading-relaxed">{item.micro}</p>
                </div>
                {/* Estrategia */}
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-xs text-green-400 font-medium">
                    <Target size={11} /> Estrategia
                  </div>
                  <p className="text-xs text-green-300 leading-relaxed">{item.estrategia}</p>
                  {item.segmento && (
                    <span className="inline-block text-xs bg-indigo-900 text-indigo-300 px-2 py-0.5 rounded mt-1">
                      {item.segmento}
                    </span>
                  )}
                </div>
                {/* Urgencia */}
                <div className="flex items-center justify-center">
                  <div className={`text-center px-4 py-3 rounded-xl w-full ${
                    item.urgencia >= 9 ? "bg-red-950 border border-red-800" :
                    item.urgencia >= 7 ? "bg-yellow-950 border border-yellow-800" :
                                         "bg-green-950 border border-green-800"
                  }`}>
                    <p className="text-xs text-gray-400 mb-1">Urgencia</p>
                    <p className={`text-3xl font-bold ${
                      item.urgencia >= 9 ? "text-red-300" :
                      item.urgencia >= 7 ? "text-yellow-300" : "text-green-300"
                    }`}>{item.urgencia}</p>
                    <p className="text-xs text-gray-500">/ 10</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
