"use client";

import { useState, useRef } from "react";
import {
  Plus, Trash2, Sparkles, Loader2, Link, Image as ImageIcon,
  MessageSquare, X, Calendar, Smile, ChevronDown, ChevronUp, Pencil,
} from "lucide-react";
import ReporteSemanalView from "./ReporteSemanalView";
import { ReactionIcons, REACTION_CONFIG } from "./ReactionIcons";
import type { ReporteSemanal } from "@/app/api/publicaciones/reporte/route";

interface Ficha {
  id:          string;
  titulo:      string;
  fecha:       string;
  urls:        string[];
  imagenes:    { file: File; preview: string }[];
  comentarios: string;
  reacciones:  Record<string, string>;
  // qué secciones están activas
  showImagenes:    boolean;
  showComentarios: boolean;
  showReacciones:  boolean;
}

let counter = 0;
function newFicha(): Ficha {
  counter++;
  return {
    id:              `f${counter}`,
    titulo:          `Publicación ${counter}`,
    fecha:           new Date().toISOString().slice(0, 10),
    urls:            [""],
    imagenes:        [],
    comentarios:     "",
    reacciones:      {},
    showImagenes:    false,
    showComentarios: false,
    showReacciones:  false,
  };
}

// ── Modal para agregar/editar una publicación ─────────────────
function FichaModal({
  ficha,
  onSave,
  onClose,
}: {
  ficha: Ficha;
  onSave: (f: Ficha) => void;
  onClose: () => void;
}) {
  const [local, setLocal] = useState<Ficha>({ ...ficha });
  const fileRef = useRef<HTMLInputElement>(null);

  function upd(patch: Partial<Ficha>) { setLocal((p) => ({ ...p, ...patch })); }

  function addUrl() { upd({ urls: [...local.urls, ""] }); }
  function setUrl(i: number, v: string) {
    const urls = [...local.urls]; urls[i] = v; upd({ urls });
  }
  function removeUrl(i: number) { upd({ urls: local.urls.filter((_, idx) => idx !== i) }); }

  function addImages(files: FileList) {
    const nuevas = Array.from(files).map((f) => ({ file: f, preview: URL.createObjectURL(f) }));
    upd({ imagenes: [...local.imagenes, ...nuevas] });
  }
  function removeImage(i: number) {
    URL.revokeObjectURL(local.imagenes[i].preview);
    upd({ imagenes: local.imagenes.filter((_, idx) => idx !== i) });
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">Publicación</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Body scrollable */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Título y fecha */}
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="text-xs text-gray-500 mb-1 block">Nombre / título</label>
              <input value={local.titulo} onChange={(e) => upd({ titulo: e.target.value })}
                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2.5 text-sm text-gray-900 focus:outline-none focus:border-indigo-400" />
            </div>
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Fecha</label>
              <input type="date" value={local.fecha} onChange={(e) => upd({ fecha: e.target.value })}
                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-indigo-400" />
            </div>
          </div>

          {/* URLs */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-gray-600 flex items-center gap-1.5">
                <Link size={12} className="text-indigo-500" /> URLs
              </label>
              <button onClick={addUrl}
                className="text-xs text-indigo-500 hover:text-indigo-700 flex items-center gap-1 transition-colors">
                <Plus size={11} /> Agregar URL
              </button>
            </div>
            <div className="space-y-2">
              {local.urls.map((url, i) => (
                <div key={i} className="flex gap-2">
                  <input value={url} onChange={(e) => setUrl(i, e.target.value)}
                    placeholder="https://www.facebook.com/... · https://x.com/..."
                    className="flex-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:border-indigo-400" />
                  {local.urls.length > 1 && (
                    <button onClick={() => removeUrl(i)} className="text-gray-400 hover:text-red-500 transition-colors">
                      <X size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Botones opcionales */}
          <div className="flex flex-wrap gap-2">
            <button onClick={() => upd({ showImagenes: !local.showImagenes })}
              className={`flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg border transition-colors ${local.showImagenes ? "bg-indigo-50 border-indigo-300 text-indigo-700" : "bg-gray-50 border-gray-200 text-gray-600 hover:border-indigo-300"}`}>
              <ImageIcon size={13} /> Capturas {local.imagenes.length > 0 && `(${local.imagenes.length})`}
            </button>
            <button onClick={() => upd({ showComentarios: !local.showComentarios })}
              className={`flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg border transition-colors ${local.showComentarios ? "bg-indigo-50 border-indigo-300 text-indigo-700" : "bg-gray-50 border-gray-200 text-gray-600 hover:border-indigo-300"}`}>
              <MessageSquare size={13} /> Comentarios {local.comentarios && "✓"}
            </button>
            <button onClick={() => upd({ showReacciones: !local.showReacciones })}
              className={`flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg border transition-colors ${local.showReacciones ? "bg-indigo-50 border-indigo-300 text-indigo-700" : "bg-gray-50 border-gray-200 text-gray-600 hover:border-indigo-300"}`}>
              <Smile size={13} /> Reacciones {Object.values(local.reacciones).some(v => parseInt(v) > 0) && "✓"}
            </button>
          </div>

          {/* Capturas */}
          {local.showImagenes && (
            <div>
              <input ref={fileRef} type="file" accept="image/*" multiple className="hidden"
                onChange={(e) => e.target.files && addImages(e.target.files)} />
              {local.imagenes.length > 0 ? (
                <div className="flex gap-2 flex-wrap mb-2">
                  {local.imagenes.map((img, i) => (
                    <div key={i} className="relative group">
                      <img src={img.preview} alt="" className="w-20 h-14 object-cover rounded-lg border border-gray-200" />
                      <button onClick={() => removeImage(i)}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <X size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
              <button onClick={() => fileRef.current?.click()}
                className="w-full border-2 border-dashed border-gray-200 rounded-xl py-4 text-xs text-gray-400 hover:border-indigo-300 hover:text-indigo-500 transition-colors flex items-center justify-center gap-2">
                <ImageIcon size={14} /> Agregar capturas de pantalla
              </button>
            </div>
          )}

          {/* Comentarios */}
          {local.showComentarios && (
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Comentarios destacados</label>
              <textarea value={local.comentarios} onChange={(e) => upd({ comentarios: e.target.value })}
                rows={4} placeholder="Pega los comentarios más relevantes, uno por línea..."
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-indigo-400 resize-none" />
            </div>
          )}

          {/* Reacciones */}
          {local.showReacciones && (
            <div>
              <label className="text-xs text-gray-500 mb-2 block">Reacciones</label>
              <div className="grid grid-cols-9 gap-2">
                {REACTION_CONFIG.map(({ key, label }) => {
                  const Icon = ReactionIcons[key];
                  return (
                    <div key={key} className="flex flex-col items-center gap-1">
                      <Icon size={22} />
                      <input type="number" min="0"
                        value={local.reacciones[key] ?? ""}
                        onChange={(e) => upd({ reacciones: { ...local.reacciones, [key]: e.target.value } })}
                        placeholder="0"
                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-1 py-1 text-xs text-gray-900 text-center focus:outline-none focus:border-indigo-400" />
                      <span className="text-xs text-gray-400 text-center leading-tight">{label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-2 px-5 py-4 border-t border-gray-100">
          <button onClick={() => onSave(local)}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium py-2.5 rounded-xl transition-colors">
            Guardar publicación
          </button>
          <button onClick={onClose}
            className="px-4 bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm rounded-xl transition-colors">
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Componente principal ──────────────────────────────────────
export default function AnalizadorMultiple() {
  const [fichas,  setFichas]  = useState<Ficha[]>([]);
  const [modal,   setModal]   = useState<Ficha | null>(null);
  const [periodo, setPeriodo] = useState(() => {
    const now = new Date();
    const start = new Date(now); start.setDate(now.getDate() - 6);
    return `${start.toLocaleDateString("es-MX")} – ${now.toLocaleDateString("es-MX")}`;
  });
  const [loading, setLoading] = useState(false);
  const [reporte, setReporte] = useState<ReporteSemanal | null>(null);
  const [error,   setError]   = useState("");

  function openNew()       { setModal(newFicha()); }
  function openEdit(f: Ficha) { setModal({ ...f }); }

  function saveModal(f: Ficha) {
    setFichas((prev) => {
      const exists = prev.find((p) => p.id === f.id);
      return exists ? prev.map((p) => p.id === f.id ? f : p) : [...prev, f];
    });
    setModal(null);
  }

  function removeFicha(id: string) {
    setFichas((prev) => prev.filter((f) => f.id !== id));
  }

  async function analizar() {
    if (fichas.length === 0) { setError("Agrega al menos una publicación"); return; }
    setError(""); setLoading(true); setReporte(null);

    const fichasData = await Promise.all(fichas.map(async (f) => {
      const imagenesB64 = await Promise.all(
        f.imagenes.map((img) => new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target?.result as string);
          reader.readAsDataURL(img.file);
        }))
      );
      const reaccionesNum: Record<string, number> = {};
      Object.entries(f.reacciones).forEach(([k, v]) => {
        const n = parseInt(v); if (!isNaN(n) && n > 0) reaccionesNum[k] = n;
      });
      return {
        id: f.id, titulo: f.titulo, fecha: f.fecha,
        urls: f.urls.filter((u) => u.trim()),
        imagenes: imagenesB64,
        comentarios: f.comentarios,
        reacciones: reaccionesNum,
      };
    }));

    const res = await fetch("/api/publicaciones/reporte", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fichas: fichasData, periodo }),
    });
    const data = await res.json();
    if (!res.ok) setError(data.error ?? "Error al generar reporte");
    else         setReporte(data);
    setLoading(false);
  }

  return (
    <div className="space-y-5">
      {/* Modal */}
      {modal && <FichaModal ficha={modal} onSave={saveModal} onClose={() => setModal(null)} />}

      {/* Periodo */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-3">
        <Calendar size={16} className="text-indigo-500 shrink-0" />
        <div className="flex-1">
          <label className="text-xs text-gray-500 block mb-1">Periodo del reporte</label>
          <input value={periodo} onChange={(e) => setPeriodo(e.target.value)}
            placeholder="Ej. 1 al 7 de abril 2026"
            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-indigo-400" />
        </div>
      </div>

      {/* Lista de fichas */}
      {fichas.length > 0 && (
        <div className="space-y-2">
          {fichas.map((f, i) => {
            const hasExtras = f.imagenes.length > 0 || f.comentarios || Object.values(f.reacciones).some(v => parseInt(v) > 0);
            return (
              <div key={f.id} className="bg-white rounded-xl border border-gray-200 px-4 py-3 flex items-center gap-3">
                <span className="w-7 h-7 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{f.titulo}</p>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    <span className="text-xs text-gray-400">{new Date(f.fecha).toLocaleDateString("es-MX")}</span>
                    {f.urls.filter(u => u.trim()).length > 0 && (
                      <span className="text-xs text-indigo-500 flex items-center gap-0.5"><Link size={10} /> {f.urls.filter(u => u.trim()).length} URL</span>
                    )}
                    {f.imagenes.length > 0 && (
                      <span className="text-xs text-indigo-500 flex items-center gap-0.5"><ImageIcon size={10} /> {f.imagenes.length}</span>
                    )}
                    {f.comentarios && (
                      <span className="text-xs text-indigo-500 flex items-center gap-0.5"><MessageSquare size={10} /> comentarios</span>
                    )}
                    {Object.values(f.reacciones).some(v => parseInt(v) > 0) && (
                      <span className="text-xs text-indigo-500 flex items-center gap-0.5"><Smile size={10} /> reacciones</span>
                    )}
                  </div>
                </div>
                <button onClick={() => openEdit(f)}
                  className="text-gray-400 hover:text-indigo-600 p-1.5 rounded-lg hover:bg-indigo-50 transition-colors">
                  <Pencil size={14} />
                </button>
                <button onClick={() => removeFicha(f.id)}
                  className="text-gray-400 hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors">
                  <Trash2 size={14} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Botón agregar */}
      <button onClick={openNew}
        className="w-full flex items-center justify-center gap-2 py-3.5 border-2 border-dashed border-gray-300 rounded-xl text-sm text-gray-500 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/30 transition-all">
        <Plus size={16} /> Agregar publicación
      </button>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-xs text-red-600">{error}</div>
      )}

      {/* Generar reporte */}
      <button onClick={analizar} disabled={loading || fichas.length === 0}
        className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-medium py-4 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm shadow-sm">
        {loading
          ? <><Loader2 size={16} className="animate-spin" /> Generando reporte de {fichas.length} publicaciones...</>
          : <><Sparkles size={16} /> Generar reporte semanal ({fichas.length} publicaciones)</>
        }
      </button>

      {/* Reporte */}
      {reporte && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-700">Reporte: {reporte.periodo}</h2>
            <button onClick={() => setReporte(null)}
              className="text-xs text-gray-400 hover:text-gray-700 bg-white border border-gray-200 px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5">
              <X size={12} /> Nuevo reporte
            </button>
          </div>
          <ReporteSemanalView data={reporte} />
        </div>
      )}
    </div>
  );
}
