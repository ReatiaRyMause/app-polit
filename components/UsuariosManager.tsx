"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Loader2, X, Save, ShieldCheck } from "lucide-react";

interface Usuario {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

const ROLES = ["ADMIN", "ESTRATEGA", "ANALISTA", "ENCUESTADOR"];

const ROLE_STYLES: Record<string, string> = {
  ADMIN:       "bg-red-900 text-red-300",
  ESTRATEGA:   "bg-indigo-900 text-indigo-300",
  ANALISTA:    "bg-blue-900 text-blue-300",
  ENCUESTADOR: "bg-green-900 text-green-300",
};

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administrador", ESTRATEGA: "Estratega",
  ANALISTA: "Analista",   ENCUESTADOR: "Encuestador",
};

export default function UsuariosManager({ usuarios: initial }: { usuarios: Usuario[] }) {
  const router = useRouter();
  const [usuarios,  setUsuarios]  = useState(initial);
  const [showForm,  setShowForm]  = useState(false);
  const [editando,  setEditando]  = useState<Usuario | null>(null);
  const [saving,    setSaving]    = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error,     setError]     = useState("");

  // Form state
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "ENCUESTADOR" });

  function openNew() {
    setEditando(null);
    setForm({ name: "", email: "", password: "", role: "ENCUESTADOR" });
    setError("");
    setShowForm(true);
  }

  function openEdit(u: Usuario) {
    setEditando(u);
    setForm({ name: u.name, email: u.email, password: "", role: u.role });
    setError("");
    setShowForm(true);
  }

  function closeForm() { setShowForm(false); setEditando(null); setError(""); }

  async function handleSave() {
    if (!form.name || !form.email || (!editando && !form.password)) {
      setError("Nombre, email y contraseña son requeridos");
      return;
    }
    setSaving(true);
    setError("");

    const url    = editando ? `/api/usuarios/${editando.id}` : "/api/usuarios";
    const method = editando ? "PATCH" : "POST";
    const body   = editando
      ? { name: form.name, role: form.role, ...(form.password && { password: form.password }) }
      : form;

    const res  = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error ?? "Error al guardar");
    } else {
      if (editando) {
        setUsuarios((prev) => prev.map((u) => u.id === data.id ? data : u));
      } else {
        setUsuarios((prev) => [...prev, data]);
      }
      closeForm();
      router.refresh();
    }
    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm("¿Eliminar este usuario? Esta acción no se puede deshacer.")) return;
    setDeletingId(id);
    const res = await fetch(`/api/usuarios/${id}`, { method: "DELETE" });
    if (res.ok) {
      setUsuarios((prev) => prev.filter((u) => u.id !== id));
    } else {
      const data = await res.json();
      alert(data.error ?? "Error al eliminar");
    }
    setDeletingId(null);
  }

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {ROLES.map((role) => (
          <div key={role} className="bg-gray-900 rounded-xl p-4 border border-gray-800">
            <p className="text-xs text-gray-400">{ROLE_LABELS[role]}</p>
            <p className="text-3xl font-bold text-white mt-1">
              {usuarios.filter((u) => u.role === role).length}
            </p>
          </div>
        ))}
      </div>

      {/* Header tabla */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-400">{usuarios.length} usuarios registrados</p>
        <button onClick={openNew}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm px-4 py-2 rounded-lg transition-colors">
          <Plus size={15} /> Nuevo usuario
        </button>
      </div>

      {/* Modal form */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl border border-gray-700 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-indigo-400" />
                <h2 className="text-sm font-semibold text-white">
                  {editando ? "Editar usuario" : "Nuevo usuario"}
                </h2>
              </div>
              <button onClick={closeForm} className="text-gray-500 hover:text-white transition-colors">
                <X size={16} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {error && (
                <div className="bg-red-950 border border-red-800 rounded-lg px-3 py-2 text-xs text-red-300">
                  {error}
                </div>
              )}

              {[
                { key: "name",     label: "Nombre completo",  type: "text",     placeholder: "Ej. María García" },
                { key: "email",    label: "Email",            type: "email",    placeholder: "maria@ejemplo.com", disabled: !!editando },
                { key: "password", label: editando ? "Nueva contraseña (dejar vacío para no cambiar)" : "Contraseña", type: "password", placeholder: "••••••••" },
              ].map(({ key, label, type, placeholder, disabled }) => (
                <div key={key}>
                  <label className="text-xs text-gray-400 mb-1 block">{label}</label>
                  <input
                    type={type}
                    value={(form as any)[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    placeholder={placeholder}
                    disabled={disabled}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 disabled:opacity-50"
                  />
                </div>
              ))}

              <div>
                <label className="text-xs text-gray-400 mb-1 block">Rol</label>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500">
                  {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                </select>
                <p className="text-xs text-gray-600 mt-1">
                  {form.role === "ADMIN" && "Acceso total al sistema"}
                  {form.role === "ESTRATEGA" && "Puede editar candidatos y ver todos los módulos"}
                  {form.role === "ANALISTA" && "Solo lectura en todos los módulos"}
                  {form.role === "ENCUESTADOR" && "Solo puede capturar respuestas en campo"}
                </p>
              </div>

              <div className="flex gap-3 pt-2">
                <button onClick={handleSave} disabled={saving}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2">
                  {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                  {saving ? "Guardando..." : editando ? "Guardar cambios" : "Crear usuario"}
                </button>
                <button onClick={closeForm}
                  className="px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-400 text-sm rounded-lg transition-colors">
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabla */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-800 text-xs text-gray-500">
              <th className="text-left px-5 py-3 font-medium">Usuario</th>
              <th className="text-left px-5 py-3 font-medium">Rol</th>
              <th className="text-left px-5 py-3 font-medium hidden lg:table-cell">Registrado</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {usuarios.map((u) => (
              <tr key={u.id} className="hover:bg-gray-800/50 transition-colors">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-900 flex items-center justify-center text-xs font-bold text-indigo-300 shrink-0">
                      {u.name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm text-white font-medium">{u.name}</p>
                      <p className="text-xs text-gray-500">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3">
                  <span className={`text-xs px-2 py-1 rounded font-medium ${ROLE_STYLES[u.role] ?? "bg-gray-800 text-gray-300"}`}>
                    {ROLE_LABELS[u.role] ?? u.role}
                  </span>
                </td>
                <td className="px-5 py-3 text-xs text-gray-500 hidden lg:table-cell">
                  {new Date(u.createdAt).toLocaleDateString("es-MX")}
                </td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2 justify-end">
                    <button onClick={() => openEdit(u)}
                      className="text-gray-500 hover:text-white transition-colors p-1.5 rounded hover:bg-gray-700">
                      <Pencil size={14} />
                    </button>
                    <button onClick={() => handleDelete(u.id)} disabled={deletingId === u.id}
                      className="text-gray-500 hover:text-red-400 transition-colors p-1.5 rounded hover:bg-gray-700 disabled:opacity-50">
                      {deletingId === u.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
