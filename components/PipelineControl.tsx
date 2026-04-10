"use client";

import { useState } from "react";
import { Play, Loader2, CheckCircle, AlertTriangle } from "lucide-react";

interface PipelineResult {
  keyword: string;
  total: number;
  saved: number;
  errors: string[];
}

export default function PipelineControl() {
  const [running,  setRunning]  = useState(false);
  const [results,  setResults]  = useState<PipelineResult[] | null>(null);
  const [error,    setError]    = useState("");

  async function runPipeline() {
    setRunning(true);
    setResults(null);
    setError("");

    try {
      const res = await fetch("/api/pipeline/run", {
        method: "POST",
        signal: AbortSignal.timeout(90000), // 90 segundos máximo
      });
      const data = await res.json();

      if (!res.ok) setError(data.error ?? "Error desconocido");
      else setResults(data.results);
    } catch (err: any) {
      if (err.name === "TimeoutError") {
        setError("El pipeline tardó demasiado. Intenta con menos keywords activas.");
      } else {
        setError(err.message ?? "Error de conexión");
      }
    }
    setRunning(false);
  }

  const totalSaved  = results?.reduce((s, r) => s + r.saved, 0) ?? 0;
  const totalErrors = results?.flatMap((r) => r.errors).filter(Boolean) ?? [];

  return (
    <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-sm font-semibold text-gray-300">Pipeline de Ingesta</h2>
        </div>
        <button
          onClick={runPipeline}
          disabled={running}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm px-4 py-2 rounded-lg transition-colors"
        >
          {running ? <Loader2 size={15} className="animate-spin" /> : <Play size={15} />}
          {running ? "Ejecutando..." : "Ejecutar ahora"}
        </button>
      </div>

      {error && (
        <div className="bg-red-950 border border-red-800 rounded-lg px-3 py-2 text-xs text-red-300 mb-3">
          {error}
        </div>
      )}

      {results && (
        <div className="space-y-2">
          <div className="flex gap-4 text-xs mb-3">
            <span className="text-green-400 flex items-center gap-1">
              <CheckCircle size={12} /> {totalSaved} menciones guardadas
            </span>
            {totalErrors.length > 0 && (
              <span className="text-yellow-400 flex items-center gap-1">
                <AlertTriangle size={12} /> {totalErrors.length} errores
              </span>
            )}
          </div>

          {results.map((r) => (
            <div key={r.keyword} className="bg-gray-800 rounded-lg px-3 py-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-white font-medium">"{r.keyword}"</span>
                <span className="text-xs text-gray-400">{r.saved} guardadas / {r.total} total</span>
              </div>
              {r.errors.length > 0 && (
                <div className="mt-1 space-y-0.5">
                  {r.errors.map((e, i) => (
                    <p key={i} className="text-xs text-yellow-500">{e}</p>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {!results && !running && (
        <p className="text-xs text-gray-500">
          Recolecta y analiza menciones con IA.
          Tiempo estimado: <span className="text-indigo-400"></span>.
        </p>
      )}
    </div>
  );
}
