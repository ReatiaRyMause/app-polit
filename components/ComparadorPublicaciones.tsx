"use client";

import { useState, useRef } from "react";
import { Plus, Trash2, Sparkles, Loader2, Link, FileText, X, Trophy, TrendingDown } from "lucide-react";
import ComparacionDashboard from "./ComparacionDashboard";
import type { ComparacionResultado } from "@/app/api/publicaciones/comparar/route";

interface Entrada {
  id:    string;
  label: string;
  tipo:  "url" | "texto";
  input: string;
}

let counter = 1;

export default function ComparadorPublicaciones() {
  const [entradas,   setEntradas]   = useState<Entrada[]>([
    { id: "p1", label: "Publicación 1", tipo: "url",   input: "" },
    { id: "p2", label: "Publicación 2", tipo: "texto", input: "" },
  ]);
  const [loading,    setLoading]    = useState(false);
  const [resultado,  setResultado]  = useState<ComparacionResultado | null>(null);
  const [error,      setError]      = useState("");

  function addEntrada() {
    counter++;
    setEntradas((prev) => [...prev, { id: `p${counter}`, label: `Publicación ${counter}`, tipo: "url", input: "" }]);
  }

  function removeEntrada(id: string) {
    setEntradas((prev) => prev.filter((e) => e.id !== id));
  }

  function update(id: string, field: keyof Entrada, value: string) {
    setEntradas((prev) => prev.map((e) => e.id === id ? { ...e, [field]: value } : e));
  }

  async function analizar() {
    const validas = entradas.filter((e) => e.input.trim());
    if (validas.length < 2) { setError("Agrega al menos 2 publicaciones con contenido"); return; }

    setLoading(true); setError(""); setResultado(null);

    const res = await fetch("/api/publicaciones/comparar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ publicaciones: validas }),
    });

    const data = await res.json();
    if (!res.ok) setError(data.error ?? "Error al analizar");
    else         setResultado(data);
    setLoading(false);
  }

  return (
    <div className="space-y-6">
      {/* Formulario de entradas */}
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Publicaciones a comparar</h2>
          <button onClick={addEntrada}
            className="flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-700 font-medium transition-colors">
            <Plus size={13} /> Agregar publicación
          </button>
        </div>

        <div className="p-5 space-y-3">
          {entradas.map((e, i) => (
            <div key={e.id} className="bg-gray-50 rounded-xl p-4 border border-gray-200">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <input
                  value={e.label}
                  onChange={(ev) => update(e.id, "label", ev.target.value)}
                  className="flex-1 bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-gray-900 font-medium focus:outline-none focus:border-indigo-400"
                  placeholder="Nombre de la publicación"
                />
                <div className="flex gap-1">
                  <button
                    onClick={() => update(e.id, "tipo", "url")}
                    className={`flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg transition-colors ${e.tipo === "url" ? "bg-indigo-600 text-white" : "bg-white text-gray-500 border border-gray-200 hover:text-gray-800"}`}>
                    <Link size={11} /> URL
                  </button>
                  <button
                    onClick={() => update(e.id, "tipo", "texto")}
                    className={`flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg transition-colors ${e.tipo === "texto" ? "bg-indigo-600 text-white" : "bg-white text-gray-500 border border-gray-200 hover:text-gray-800"}`}>
                    <FileText size={11} /> Texto
                  </button>
                </div>
                {entradas.length > 2 && (
                  <button onClick={() => removeEntrada(e.id)}
                    className="text-gray-400 hover:text-red-500 transition-colors p-1">
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              {e.tipo === "url" ? (
                <input
                  value={e.input}
                  onChange={(ev) => update(e.id, "input", ev.target.value)}
                  placeholder="https://www.facebook.com/... · https://x.com/... · https://youtube.com/..."
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-indigo-400"
                />
              ) : (
                <textarea
                  value={e.input}
                  onChange={(ev) => update(e.id, "input", ev.target.value)}
                  rows={3}
                  placeholder="Pega el texto de la publicación aquí..."
                  className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-indigo-400 resize-none"
                />
              )}
            </div>
          ))}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-xs text-red-600">
              {error}
            </div>
          )}

          <button onClick={analizar} disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-medium py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm">
            {loading
              ? <><Loader2 size={16} className="animate-spin" /> Analizando {entradas.filter(e => e.input).length} publicaciones...</>
              : <><Sparkles size={16} /> Comparar publicaciones</>
            }
          </button>
        </div>
      </div>

      {/* Resultados */}
      {resultado && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-700">Resultados del análisis comparativo</h2>
            <button onClick={() => setResultado(null)}
              className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-700 bg-white border border-gray-200 px-3 py-1.5 rounded-lg transition-colors">
              <X size={12} /> Nueva comparación
            </button>
          </div>
          <ComparacionDashboard data={resultado} />
        </div>
      )}
    </div>
  );
}
