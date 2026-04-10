"use client";

import { useState, useRef } from "react";
import { Upload, Link, FileText, Loader2, X, Image as ImageIcon, Sparkles } from "lucide-react";
import PublicacionDashboard from "./PublicacionDashboard";
import { ReactionIcons, REACTION_CONFIG } from "./ReactionIcons";
import type { PublicacionAnalisis } from "@/app/api/publicaciones/analizar/route";

type InputMode = "url" | "texto" | "imagen";

type RedSocial = "facebook" | "instagram" | "youtube" | "twitter" | "tiktok" | "otra" | null;

function detectRed(url: string): RedSocial {
  if (!url.trim()) return null;
  if (/facebook\.com/i.test(url))          return "facebook";
  if (/instagram\.com/i.test(url))         return "instagram";
  if (/youtube\.com|youtu\.be/i.test(url)) return "youtube";
  if (/twitter\.com|x\.com/i.test(url))    return "twitter";
  if (/tiktok\.com/i.test(url))            return "tiktok";
  return "otra";
}

// Redes que requieren reacciones manuales (no tienen API pública)
const REDES_CON_REACCIONES: RedSocial[] = ["facebook", "instagram", "tiktok"];

const RED_BADGES: Record<string, { label: string; color: string }> = {
  facebook:  { label: "Facebook",  color: "bg-blue-100 text-blue-700 border-blue-200"  },
  instagram: { label: "Instagram", color: "bg-pink-100 text-pink-700 border-pink-200"  },
  youtube:   { label: "YouTube",   color: "bg-red-100 text-red-700 border-red-200"     },
  twitter:   { label: "X/Twitter", color: "bg-sky-100 text-sky-700 border-sky-200"     },
  tiktok:    { label: "TikTok",    color: "bg-gray-100 text-gray-700 border-gray-200"  },
  otra:      { label: "Web",       color: "bg-gray-100 text-gray-600 border-gray-200"  },
};

export default function PublicacionesAnalyzer() {
  const [mode,      setMode]      = useState<InputMode>("url");
  const [url,       setUrl]       = useState("");
  const [texto,     setTexto]     = useState("");
  const [imagen,    setImagen]    = useState<File | null>(null);
  const [preview,   setPreview]   = useState<string | null>(null);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState("");
  const [resultado, setResultado] = useState<PublicacionAnalisis | null>(null);
  const [reaccionValues, setReaccionValues] = useState<Record<string, string>>({});
  const [comentariosTexto, setComentariosTexto] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const redDetectada = mode === "url" ? detectRed(url) : null;
  const mostrarReacciones = REDES_CON_REACCIONES.includes(redDetectada) || mode === "texto";
  const badge = redDetectada ? RED_BADGES[redDetectada] : null;

  function handleImagen(file: File) {
    setImagen(file);
    setPreview(URL.createObjectURL(file));
  }

  function clearImagen() {
    setImagen(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
  }

  async function analizar() {
    setError(""); setLoading(true); setResultado(null);

    const form = new FormData();
    if (mode === "url"    && url.trim())    form.append("url",    url.trim());
    if (mode === "texto"  && texto.trim())  form.append("texto",  texto.trim());
    if (mode === "imagen" && imagen)        form.append("imagen", imagen);

    const reaccionesObj: Record<string, number> = {};
    Object.entries(reaccionValues).forEach(([k, v]) => {
      const n = parseInt(v);
      if (!isNaN(n) && n > 0) reaccionesObj[k] = n;
    });
    if (Object.keys(reaccionesObj).length > 0) {
      form.append("reacciones", JSON.stringify(reaccionesObj));
    }
    if (comentariosTexto.trim()) {
      form.append("comentarios", comentariosTexto.trim());
    }

    const res  = await fetch("/api/publicaciones/analizar", { method: "POST", body: form });
    const data = await res.json();
    if (!res.ok) setError(data.error ?? "Error al analizar");
    else         setResultado(data);
    setLoading(false);
  }

  const canAnalyze = (mode === "url" && url.trim()) ||
                     (mode === "texto" && texto.trim()) ||
                     (mode === "imagen" && imagen);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
        {/* Tabs */}
        <div className="flex border-b border-gray-200 bg-gray-50">
          {([
            { key: "url",    label: "URL",     icon: Link },
            { key: "texto",  label: "Texto",   icon: FileText },
            { key: "imagen", label: "Captura", icon: ImageIcon },
          ] as const).map(({ key, label, icon: Icon }) => (
            <button key={key} onClick={() => setMode(key)}
              className={`flex items-center gap-2 px-6 py-3.5 text-sm font-medium transition-colors ${
                mode === key
                  ? "border-b-2 border-indigo-500 text-indigo-600 bg-white"
                  : "text-gray-500 hover:text-gray-700"
              }`}>
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>

        <div className="p-6 space-y-5">
          {/* URL */}
          {mode === "url" && (
            <div>
              <label className="text-xs font-medium text-gray-600 mb-2 block">URL de la publicación</label>
              <div className="relative">
                <input
                  value={url}
                  onChange={(e) => { setUrl(e.target.value); setReaccionValues({}); }}
                  placeholder="https://www.facebook.com/... · https://youtube.com/... · https://x.com/..."
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-indigo-500 transition-colors pr-28"
                />
                {badge && (
                  <span className={`absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${badge.color}`}>
                    {badge.label}
                  </span>
                )}
              </div>

              {/* Info según la red detectada */}
              {redDetectada === "youtube" && (
                <p className="text-xs text-green-600 mt-2 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 shrink-0" />
                  Se extraerán likes, vistas y comentarios automáticamente
                </p>
              )}
              {redDetectada === "twitter" && (
                <p className="text-xs text-sky-600 mt-2 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500 shrink-0" />
                  Se extraerán likes, retweets y replies automáticamente
                </p>
              )}
              {(redDetectada === "facebook" || redDetectada === "instagram" || redDetectada === "tiktok") && (
                <p className="text-xs text-amber-600 mt-2 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                  Agrega las reacciones manualmente — {badge?.label}
                </p>
              )}
            </div>
          )}

          {/* Texto */}
          {mode === "texto" && (
            <div>
              <label className="text-xs font-medium text-gray-600 mb-2 block">Texto de la publicación</label>
              <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={5}
                placeholder="Pega aquí el contenido de la publicación, incluyendo hashtags y descripción..."
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-indigo-500 resize-none transition-colors" />
              <p className="text-xs text-gray-400 mt-1 text-right">{texto.length} caracteres</p>
            </div>
          )}

          {/* Imagen */}
          {mode === "imagen" && (
            <div>
              <label className="text-xs font-medium text-gray-600 mb-2 block">Captura de pantalla</label>
              <p className="text-xs text-indigo-600 mb-3 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                La IA leerá texto, reacciones y comentarios visibles automáticamente
              </p>
              {!preview ? (
                <div
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) handleImagen(f); }}
                  className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50/50 transition-all"
                >
                  <Upload size={28} className="mx-auto mb-3 text-gray-400" />
                  <p className="text-sm text-gray-600 font-medium">Arrastra la captura aquí</p>
                  <p className="text-xs text-gray-400 mt-1">o haz clic para seleccionar · PNG, JPG, WEBP</p>
                  <input ref={fileRef} type="file" accept="image/*" className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleImagen(e.target.files[0])} />
                </div>
              ) : (
                <div className="relative rounded-xl overflow-hidden border border-gray-200">
                  <img src={preview} alt="preview" className="w-full max-h-72 object-contain bg-gray-50" />
                  <button onClick={clearImagen}
                    className="absolute top-3 right-3 bg-white/90 text-gray-500 hover:text-gray-900 p-1.5 rounded-lg border border-gray-200 transition-colors backdrop-blur-sm shadow-sm">
                    <X size={14} />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Reacciones — solo para Facebook/Instagram/TikTok o texto manual */}
          {mostrarReacciones && (
            <div className="space-y-3 border-t border-gray-100 pt-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium text-gray-600">
                  Reacciones
                  {redDetectada && <span className="text-gray-400 font-normal ml-1">(de {badge?.label})</span>}
                </p>
                {Object.values(reaccionValues).some((v) => parseInt(v) > 0) && (
                  <button onClick={() => setReaccionValues({})}
                    className="text-xs text-gray-400 hover:text-red-500 transition-colors">
                    Limpiar
                  </button>
                )}
              </div>
              <div className="grid grid-cols-9 gap-2">
                {REACTION_CONFIG.map(({ key, label }) => {
                  const Icon = ReactionIcons[key];
                  return (
                    <div key={key} className="flex flex-col items-center gap-1.5">
                      <div className="w-8 h-8 flex items-center justify-center">
                        <Icon size={28} />
                      </div>
                      <input
                        type="number" min="0"
                        value={reaccionValues[key] ?? ""}
                        onChange={(e) => setReaccionValues((prev) => ({ ...prev, [key]: e.target.value }))}
                        placeholder="0"
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-1 py-1.5 text-xs text-gray-900 text-center placeholder-gray-400 focus:outline-none focus:border-indigo-400"
                      />
                      <span className="text-xs text-gray-400 text-center leading-tight">{label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Comentarios */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-gray-600">
              Comentarios destacados <span className="text-gray-400 font-normal">(opcional)</span>
            </p>
            <textarea
              value={comentariosTexto}
              onChange={(e) => setComentariosTexto(e.target.value)}
              rows={3}
              placeholder="Pega los comentarios más relevantes, uno por línea..."
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-indigo-400 resize-none transition-colors"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-xs text-red-600 flex items-center gap-2">
              <span className="shrink-0">⚠</span> {error}
            </div>
          )}

          <button onClick={analizar} disabled={!canAnalyze || loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-medium py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm shadow-sm">
            {loading
              ? <><Loader2 size={16} className="animate-spin" /> Analizando con IA...</>
              : <><Sparkles size={16} /> Analizar publicación</>
            }
          </button>
        </div>
      </div>

      {resultado && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-700">Resultado del análisis</h2>
            <button
              onClick={() => {
                setResultado(null);
                setUrl(""); setTexto(""); setComentariosTexto("");
                setReaccionValues({});
                clearImagen();
              }}
              className="flex items-center gap-2 text-xs text-gray-500 hover:text-gray-900 bg-white hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors border border-gray-200"
            >
              <X size={13} /> Nueva consulta
            </button>
          </div>
          <PublicacionDashboard data={resultado} />
        </div>
      )}
    </div>
  );
}
