"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, X, Save, Loader2 } from "lucide-react";

interface Segmento {
  id: string; nombre: string; zona: string;
  preocupacion: string; sentimiento: number;
  tamano: number; prioridad: string;
}

const PRIO_STYLES: Record<string, string> = {
  ALTA:  "bg-red-900 text-red-300",
  MEDIA: "bg-yellow-900 text-yellow-300",
  BAJA:  "bg-green-900 text-green-300",
};

const BLANK = { nombre: "", zona: "URBANA", preocupacion: "", sentimiento: 0, tamano: 0, prioridad: "MEDIA" };

export default function SegmentGridReal({ segmentos: init, canEdit }: { segmentos: Segmento[]; canEdit: boolean }) {
  const router = useRouter();
  const [segmentos, setSegmentos] = useState(init);
  const [form,      setForm]      = useState<any>(BLANK);
  const [editId,    setEditId]    = useState<string | null>(null);
  const [showForm,  setShowForm]  = useState(false);
  const [saving,    setSaving]    = useState(false);

  function openNew()          { setForm(BLANK); setEditId(null); setShowForm(true); }
  function openEdit(s: Segmento) { setForm({ ...s }); setEditId(s.id); setShowForm(true); }
  function close()            { setShowForm(false); setEditId(null); }

  async function save() {
    setSaving(true);
    const url    = editId ? `/api/segmentos/${editId}` : "/api/segmentos";
    const method = editId ? "PATCH" : "POST";
    const res    = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    if (res.ok) {
      const data = await res.json();
      setSegmentos((prev) => editId ? prev.map((s) => s.id === editId ? data : s) : [...prev, data]);
      close(); router.refresh();
    }
    setSaving(false);
  }

  async function del(id: string) {
    if (!confirm("¿Eliminar este segmento?")) return;
    await fetch(`/api/segmentos/${id}`, { method: "DELETE" });
    setSegmentos((prev) => prev.filter((s) => s.id !== id));
  }

  return (
    <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-semibold text-gray-300">Segmentos Identificados</h2>
        {canEdit && (
          <button onClick={openNew}
            className="flex items-center gap-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg transition-colors">
            <Plus size={13} /> Nuevo segmento
          </button>
        )}
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl border border-gray-700 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-800">
              <h3 className="text-sm font-semibold text-white">{editId ? "Editar segmento" : "Nuevo segmento"}</h3>
              <button onClick={close} className="text-gray-500 hover:text-white"><X size={15} /></button>
            </div>
            <div className="p-5 space-y-3">
              {[
                { key: "nombre",       label: "Nombre",           type: "text",   placeholder: "Ej. Joven Urbano" },
                { key: "preocupacion", label: "Preocupación principal", type: "text", placeholder: "Ej. Empleo y movilidad" },
                { key: "tamano",       label: "Tamaño estimado (personas)", type: "number", placeholder: "5000" },
              ].map(({ key, label, type, placeholder }) => (
                <div key={key}>
                  <label className="text-xs text-gray-400 mb-1 block">{label}</label>
                  <input type={type} value={form[key]} onChange={(e) => setForm({ ...form, [key]: type === "number" ? parseInt(e.target.value) || 0 : e.target.value })}
                    placeholder={placeholder}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500" />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Zona</label>
                  <select value={form.zona} onChange={(e) => setForm({ ...form, zona: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500">
                    {["URBANA","RURAL","MIXTA"].map((z) => <option key={z}>{z}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1 block">Prioridad</label>
                  <select value={form.prioridad} onChange={(e) => setForm({ ...form, prioridad: e.target.value })}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500">
                    {["ALTA","MEDIA","BAJA"].map((p) => <option key={p}>{p}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 mb-1 block">Sentimiento ({form.sentimiento})</label>
                <input type="range" min={-1} max={1} step={0.1} value={form.sentimiento}
                  onChange={(e) => setForm({ ...form, sentimiento: parseFloat(e.target.value) })}
                  className="w-full accent-indigo-500" />
                <div className="flex justify-between text-xs text-gray-600 mt-0.5"><span>-1 Negativo</span><span>+1 Positivo</span></div>
              </div>
              <div className="flex gap-2 pt-1">
                <button onClick={save} disabled={saving || !form.nombre}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors">
                  {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                  {saving ? "Guardando..." : "Guardar"}
                </button>
                <button onClick={close} className="px-4 bg-gray-800 hover:bg-gray-700 text-gray-400 text-sm rounded-lg transition-colors">Cancelar</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {segmentos.map((s) => {
          const sentColor = s.sentimiento < -0.4 ? "text-red-400" : s.sentimiento < 0 ? "text-yellow-400" : "text-green-400";
          const zonaColor = s.zona === "RURAL" ? "text-green-400" : s.zona === "URBANA" ? "text-blue-400" : "text-gray-400";
          return (
            <div key={s.id} className="bg-gray-800 rounded-lg p-4 border border-gray-700 group">
              <div className="flex items-start justify-between mb-2">
                <span className={`text-xs px-2 py-0.5 rounded ${PRIO_STYLES[s.prioridad] ?? "bg-gray-700 text-gray-300"}`}>
                  {s.prioridad}
                </span>
                {canEdit && (
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(s)} className="text-gray-500 hover:text-white p-1 rounded hover:bg-gray-700 transition-colors">
                      <Pencil size={12} />
                    </button>
                    <button onClick={() => del(s.id)} className="text-gray-500 hover:text-red-400 p-1 rounded hover:bg-gray-700 transition-colors">
                      <Trash2 size={12} />
                    </button>
                  </div>
                )}
              </div>
              <h3 className="text-sm font-semibold text-white">{s.nombre}</h3>
              <p className="text-xs text-gray-400 mt-1">{s.preocupacion}</p>
              <div className="flex items-center justify-between mt-3 text-xs">
                <span className={zonaColor}>{s.zona}</span>
                <span className="text-gray-500">{s.tamano.toLocaleString("es-MX")} personas</span>
                <span className={`font-mono font-bold ${sentColor}`}>
                  {s.sentimiento > 0 ? "+" : ""}{s.sentimiento.toFixed(1)}
                </span>
              </div>
              {/* Mini barra de sentimiento */}
              <div className="mt-2 w-full bg-gray-700 rounded-full h-1">
                <div className={`h-1 rounded-full transition-all ${s.sentimiento < -0.3 ? "bg-red-500" : s.sentimiento < 0.1 ? "bg-yellow-500" : "bg-green-500"}`}
                  style={{ width: `${((s.sentimiento + 1) / 2) * 100}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
