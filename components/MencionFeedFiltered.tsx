"use client";

import { useEffect, useState } from "react";
import { Loader2, ExternalLink } from "lucide-react";
import type { GeoFilterValue } from "./GeoFilter";

interface Mencion {
  id: string; fuente: string; texto: string;
  sentimiento: number; zona: string | null;
  url: string | null; fecha: string;
  keyword: { palabra: string };
  municipio?: string | null;
  estado?: string | null;
}

const FUENTE_COLORS: Record<string, string> = {
  TWITTER:  "bg-sky-100 text-sky-700",
  YOUTUBE:  "bg-red-100 text-red-700",
  NOTICIAS: "bg-orange-100 text-orange-700",
  OTRO:     "bg-gray-100 text-gray-600",
};

export default function MencionFeedFiltered({ geo }: { geo: GeoFilterValue }) {
  const [menciones, setMenciones] = useState<Mencion[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [fuente,    setFuente]    = useState("");

  async function load(f = "") {
    setLoading(true);
    const params = new URLSearchParams({ limit: "50" });
    if (f)             params.set("fuente",    f);
    if (geo.estado)    params.set("estado",    geo.estado);
    if (geo.municipio) params.set("municipio", geo.municipio);

    const res = await fetch(`/api/menciones?${params}`);
    if (res.ok) setMenciones(await res.json());
    setLoading(false);
  }

  useEffect(() => { load(fuente); }, [geo, fuente]);

  // Filtro local por municipio
  const filtered = geo.municipio
    ? menciones.filter((m) =>
        m.texto.toLowerCase().includes(geo.municipio.toLowerCase()) ||
        m.municipio?.toLowerCase().includes(geo.municipio.toLowerCase())
      )
    : menciones;

  return (
    <div className="bg-white rounded-xl p-5 border border-gray-200">
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h2 className="text-sm font-semibold text-gray-800">Feed de Menciones</h2>
        <div className="flex gap-1">
          {["", "TWITTER", "YOUTUBE", "NOTICIAS"].map((f) => (
            <button key={f} onClick={() => setFuente(f)}
              className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${
                fuente === f ? "bg-indigo-600 text-white" : "bg-gray-100 text-gray-500 hover:text-gray-800"
              }`}>
              {f || "Todas"}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-8"><Loader2 size={20} className="animate-spin text-gray-400" /></div>
      ) : filtered.length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-8">
          {geo.estado || geo.municipio || geo.ciudad
            ? "Sin menciones para este filtro geográfico"
            : "Sin menciones — ejecuta el pipeline"}
        </p>
      ) : (
        <div className="space-y-3 max-h-96 overflow-y-auto">
          <p className="text-xs text-gray-400">{filtered.length} menciones</p>
          {filtered.map((m) => {
            const sent = m.sentimiento ?? 0;
            const sentColor = sent > 0.1 ? "text-green-600" : sent < -0.3 ? "text-red-600" : "text-yellow-600";
            return (
              <div key={m.id} className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className={`text-xs px-2 py-0.5 rounded font-medium ${FUENTE_COLORS[m.fuente] ?? "bg-gray-100 text-gray-600"}`}>
                    {m.fuente}
                  </span>
                  <span className="text-xs text-indigo-500">"{m.keyword.palabra}"</span>
                  {m.zona && (
                    <span className={`text-xs px-1.5 py-0.5 rounded ${m.zona === "RURAL" ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"}`}>
                      {m.zona}
                    </span>
                  )}
                  <span className={`text-xs font-mono ml-auto ${sentColor}`}>
                    {sent > 0 ? "+" : ""}{sent.toFixed(2)}
                  </span>
                </div>
                <p className="text-xs text-gray-700 leading-relaxed line-clamp-2">{m.texto}</p>
                <div className="flex items-center justify-between mt-1.5">
                  <span className="text-xs text-gray-400">
                    {new Date(m.fecha).toLocaleString("es-MX", { dateStyle: "short", timeStyle: "short" })}
                  </span>
                  {m.url && (
                    <a href={m.url} target="_blank" rel="noopener noreferrer"
                      className="text-xs text-gray-400 hover:text-indigo-500 flex items-center gap-1 transition-colors">
                      <ExternalLink size={11} /> Ver fuente
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
