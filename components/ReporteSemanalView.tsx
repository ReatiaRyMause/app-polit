"use client";

import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  RadialBarChart, RadialBar, PieChart, Pie,
} from "recharts";
import {
  Trophy, TrendingUp, AlertTriangle, Target, CheckCircle,
  Lightbulb, ChevronDown, ChevronUp, Users, MessageSquare,
  Megaphone, Shield, Zap,
} from "lucide-react";
import type { ReporteSemanal, PublicacionAnalizada } from "@/app/api/publicaciones/reporte/route";

const TT = {
  contentStyle: { backgroundColor: "#ffffff", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 11 },
  labelStyle:   { color: "#111827" },
};

const COLORS = ["#6366f1","#22c55e","#f59e0b","#ef4444","#8b5cf6","#06b6d4","#f97316","#ec4899"];
const EMOCION_COLORS: Record<string, string> = {
  enojo: "#ef4444", miedo: "#f97316", esperanza: "#22c55e",
  orgullo: "#6366f1", cinismo: "#8b5cf6", neutral: "#6b7280",
};

function sentColor(s: number) { return s > 0.1 ? "#16a34a" : s < -0.1 ? "#dc2626" : "#ca8a04"; }
function scoreColor(n: number) { return n >= 7 ? "#16a34a" : n >= 4 ? "#ca8a04" : "#dc2626"; }

const IMPACTO_STYLES: Record<string, string> = {
  alto:  "bg-green-100 text-green-700 border-green-200",
  medio: "bg-yellow-100 text-yellow-700 border-yellow-200",
  bajo:  "bg-gray-100 text-gray-600 border-gray-200",
};

// ── Tarjeta detallada de una publicación ─────────────────────
function PublicacionCard({ p, index }: { p: PublicacionAnalizada; index: number }) {
  const [open, setOpen] = useState(false);
  const radial = [{ value: p.puntuacion * 10, fill: scoreColor(p.puntuacion) }];

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      {/* Header colapsable */}
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-5 py-4 hover:bg-gray-50 transition-colors text-left">
        <span className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
          style={{ backgroundColor: COLORS[index % COLORS.length] }}>
          {index + 1}
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate">{p.titulo}</p>
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            {p.fecha && <span className="text-xs text-gray-400">{new Date(p.fecha).toLocaleDateString("es-MX")}</span>}
            {p.fuentes.length > 0 && <span className="text-xs text-gray-400">{p.fuentes.join(", ")}</span>}
            <span className="text-xs capitalize px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-600">{p.tonoComunicacion}</span>
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${p.alcance === "viral" ? "bg-purple-100 text-purple-700" : p.alcance === "alto" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
              {p.alcance}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right">
            <p className="text-xl font-bold" style={{ color: scoreColor(p.puntuacion) }}>{p.puntuacion}</p>
            <p className="text-xs" style={{ color: sentColor(p.sentimiento) }}>
              {p.sentimiento > 0 ? "+" : ""}{p.sentimiento.toFixed(2)}
            </p>
          </div>
          {open ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
        </div>
      </button>

      {open && (
        <div className="border-t border-gray-100 p-5 space-y-5">
          {/* Métricas visuales */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Gauge puntuación */}
            <div className="bg-gray-50 rounded-xl p-3 flex flex-col items-center">
              <p className="text-xs text-gray-500 mb-1">Puntuación</p>
              <div className="relative w-16 h-16">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart cx="50%" cy="50%" innerRadius="55%" outerRadius="90%"
                    startAngle={210} endAngle={-30} data={radial}>
                    <RadialBar dataKey="value" cornerRadius={4} background={{ fill: "#e5e7eb" }} />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-base font-bold" style={{ color: scoreColor(p.puntuacion) }}>{p.puntuacion}</span>
                </div>
              </div>
            </div>

            {/* Sentimiento */}
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-xs text-gray-500 mb-1">Sentimiento</p>
              <p className="text-2xl font-bold" style={{ color: sentColor(p.sentimiento) }}>
                {p.sentimiento > 0 ? "+" : ""}{p.sentimiento.toFixed(2)}
              </p>
              <p className="text-xs capitalize mt-1" style={{ color: EMOCION_COLORS[p.emocionPrincipal] ?? "#6b7280" }}>
                {p.emocionPrincipal}
              </p>
            </div>

            {/* Emociones pie */}
            {(p.emociones ?? []).length > 0 && (
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-500 mb-1">Emociones</p>
                <ResponsiveContainer width="100%" height={60} minWidth={60}>
                  <PieChart>
                    <Pie data={p.emociones} dataKey="porcentaje" cx="50%" cy="50%" outerRadius={28} innerRadius={14}>
                      {(p.emociones ?? []).map((e, i) => (
                        <Cell key={i} fill={EMOCION_COLORS[e.nombre] ?? COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip {...TT} formatter={(v) => [`${v}%`]} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Temas */}
            <div className="bg-gray-50 rounded-xl p-3">
              <p className="text-xs text-gray-500 mb-2">Temas</p>
              <div className="flex flex-wrap gap-1">
                {(p.temas ?? []).slice(0, 4).map((t, i) => (
                  <span key={t} className="text-xs px-1.5 py-0.5 rounded-full font-medium"
                    style={{ backgroundColor: `${COLORS[i % COLORS.length]}18`, color: COLORS[i % COLORS.length] }}>
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Mensaje clave + Narrativa + Audiencia */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
            <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-1.5">
                <Megaphone size={12} className="text-indigo-600" />
                <p className="text-xs font-semibold text-indigo-700">Mensaje clave</p>
              </div>
              <p className="text-xs text-gray-700 leading-relaxed">{p.mensajeClave}</p>
            </div>
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-1.5">
                <MessageSquare size={12} className="text-gray-600" />
                <p className="text-xs font-semibold text-gray-700">Narrativa</p>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">{p.narrativa}</p>
            </div>
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-1.5">
                <Users size={12} className="text-gray-600" />
                <p className="text-xs font-semibold text-gray-700">Audiencia objetivo</p>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">{p.audienciaObjetivo}</p>
            </div>
          </div>

          {/* FODA */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-green-50 border border-green-100 rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <CheckCircle size={12} className="text-green-600" />
                <p className="text-xs font-semibold text-green-700">Fortalezas</p>
              </div>
              <ul className="space-y-1.5">
                {(p.fortalezas ?? []).map((f, i) => (
                  <li key={i} className="text-xs text-gray-700 flex items-start gap-1.5">
                    <span className="text-green-500 shrink-0 font-bold">+</span>{f}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-red-50 border border-red-100 rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <AlertTriangle size={12} className="text-red-600" />
                <p className="text-xs font-semibold text-red-700">Debilidades</p>
              </div>
              <ul className="space-y-1.5">
                {(p.debilidades ?? []).map((d, i) => (
                  <li key={i} className="text-xs text-gray-700 flex items-start gap-1.5">
                    <span className="text-red-400 shrink-0 font-bold">−</span>{d}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <Lightbulb size={12} className="text-blue-600" />
                <p className="text-xs font-semibold text-blue-700">Oportunidades</p>
              </div>
              <ul className="space-y-1.5">
                {(p.oportunidades ?? []).map((o, i) => (
                  <li key={i} className="text-xs text-gray-700 flex items-start gap-1.5">
                    <span className="text-blue-500 shrink-0">→</span>{o}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-orange-50 border border-orange-100 rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <Shield size={12} className="text-orange-600" />
                <p className="text-xs font-semibold text-orange-700">Riesgos</p>
              </div>
              <ul className="space-y-1.5">
                {(p.riesgos ?? []).map((r, i) => (
                  <li key={i} className="text-xs text-gray-700 flex items-start gap-1.5">
                    <span className="text-orange-500 shrink-0">!</span>{r}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Recomendaciones detalladas */}
          {p.recomendaciones.length > 0 && (
            <div>
              <div className="flex items-center gap-1.5 mb-3">
                <Target size={13} className="text-indigo-600" />
                <p className="text-xs font-semibold text-gray-700">Recomendaciones</p>
              </div>
              <div className="space-y-2">
                {p.recomendaciones.map((r, i) => (
                  <div key={i} className="flex items-start gap-3 bg-gray-50 rounded-xl p-3 border border-gray-100">
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-xs font-semibold text-gray-800">{r.titulo}</p>
                        <span className={`text-xs px-1.5 py-0.5 rounded border ${IMPACTO_STYLES[r.impacto] ?? IMPACTO_STYLES.medio}`}>
                          {r.impacto}
                        </span>
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed">{r.descripcion}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Llamada a la acción */}
          {p.llamadaAccion && (
            <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3">
              <p className="text-xs font-semibold text-indigo-700 mb-1">Llamada a la acción detectada</p>
              <p className="text-sm text-gray-700">{p.llamadaAccion}</p>
            </div>
          )}

          {/* Análisis de comentarios */}
          {p.analisisComentarios && (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-1.5">
                <MessageSquare size={12} className="text-gray-600" />
                <p className="text-xs font-semibold text-gray-700">Análisis de comentarios</p>
                {p.sentimientoComentarios != null && (
                  <span className="text-xs font-mono ml-auto" style={{ color: sentColor(p.sentimientoComentarios) }}>
                    {p.sentimientoComentarios > 0 ? "+" : ""}{p.sentimientoComentarios.toFixed(2)}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">{p.analisisComentarios}</p>
              {p.temasComentarios && p.temasComentarios.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {p.temasComentarios.map((t) => (
                    <span key={t} className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">{t}</span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Vista principal del reporte ───────────────────────────────
export default function ReporteSemanalView({ data }: { data: ReporteSemanal }) {
  const sorted  = [...data.publicaciones].sort((a, b) => b.puntuacion - a.puntuacion);
  const barData = sorted.map((p, i) => ({ name: p.titulo.slice(0, 18), puntuacion: p.puntuacion, fill: COLORS[i % COLORS.length] }));
  const radial  = [{ value: data.puntuacionGeneral * 10, fill: scoreColor(data.puntuacionGeneral) }];

  return (
    <div className="space-y-5">
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-gray-200 flex flex-col items-center">
          <p className="text-xs text-gray-500 mb-2">Puntuación general</p>
          <div className="relative w-16 h-16">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart cx="50%" cy="50%" innerRadius="55%" outerRadius="90%"
                startAngle={210} endAngle={-30} data={radial}>
                <RadialBar dataKey="value" cornerRadius={4} background={{ fill: "#f3f4f6" }} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-lg font-bold" style={{ color: scoreColor(data.puntuacionGeneral) }}>
                {data.puntuacionGeneral}
              </span>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <p className="text-xs text-gray-500">Publicaciones</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{data.totalPublicaciones}</p>
          <p className="text-xs text-gray-400 mt-1">{data.periodo}</p>
        </div>
        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <p className="text-xs text-gray-500">Sentimiento promedio</p>
          <p className="text-3xl font-bold mt-1" style={{ color: sentColor(data.sentimientoPromedio) }}>
            {data.sentimientoPromedio > 0 ? "+" : ""}{data.sentimientoPromedio.toFixed(2)}
          </p>
        </div>
        <div className="bg-green-50 rounded-xl p-4 border border-green-200">
          <div className="flex items-center gap-1.5 mb-1">
            <Trophy size={13} className="text-green-600" />
            <p className="text-xs text-green-700 font-medium">Mejor publicación</p>
          </div>
          <p className="text-sm font-bold text-green-800 line-clamp-2">{data.mejorPublicacion}</p>
        </div>
      </div>

      {/* Resumen ejecutivo */}
      <div className="bg-white rounded-xl p-5 border border-gray-200">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Resumen ejecutivo</h3>
        <p className="text-sm text-gray-700 leading-relaxed">{data.resumenEjecutivo}</p>
      </div>

      {/* Narrativa + Audiencia + Tono */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-indigo-50 rounded-xl p-4 border border-indigo-100">
          <div className="flex items-center gap-1.5 mb-2">
            <Megaphone size={13} className="text-indigo-600" />
            <p className="text-xs font-semibold text-indigo-700">Narrativa dominante</p>
          </div>
          <p className="text-xs text-gray-700 leading-relaxed">{data.narrativaDominante}</p>
        </div>
        <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
          <div className="flex items-center gap-1.5 mb-2">
            <Users size={13} className="text-blue-600" />
            <p className="text-xs font-semibold text-blue-700">Audiencia principal</p>
          </div>
          <p className="text-xs text-gray-700 leading-relaxed">{data.audienciaPrincipal}</p>
        </div>
        <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
          <div className="flex items-center gap-1.5 mb-2">
            <MessageSquare size={13} className="text-gray-600" />
            <p className="text-xs font-semibold text-gray-700">Tono general</p>
          </div>
          <p className="text-xs text-gray-700 leading-relaxed">{data.tonoGeneral}</p>
        </div>
      </div>

      {/* Gráfica + Temas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl p-5 border border-gray-200">
          <h3 className="text-xs font-semibold text-gray-500 mb-4">Puntuación por publicación</h3>
          <ResponsiveContainer width="100%" height={Math.max(160, sorted.length * 38)}>
            <BarChart data={barData} layout="vertical" margin={{ left: 4, right: 16 }}>
              <XAxis type="number" domain={[0, 10]} tick={{ fill: "#6b7280", fontSize: 10 }} />
              <YAxis type="category" dataKey="name" tick={{ fill: "#374151", fontSize: 10 }} width={110} />
              <Tooltip {...TT} />
              <Bar dataKey="puntuacion" radius={[0, 4, 4, 0]} name="Puntuación">
                {barData.map((d, i) => <Cell key={i} fill={d.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-200">
          <h3 className="text-xs font-semibold text-gray-500 mb-3">Temas destacados</h3>
          <div className="flex flex-wrap gap-2 mb-4">
            {data.temasDestacados.map((t, i) => (
              <span key={t} className="text-xs px-3 py-1.5 rounded-lg font-medium"
                style={{ backgroundColor: `${COLORS[i % COLORS.length]}18`, color: COLORS[i % COLORS.length], border: `1px solid ${COLORS[i % COLORS.length]}40` }}>
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Logros + Mejora + Estrategia */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-green-50 rounded-xl p-5 border border-green-200">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle size={14} className="text-green-600" />
            <h3 className="text-xs font-semibold text-green-700">Logros de la semana</h3>
          </div>
          <ul className="space-y-2">
            {data.logros.map((l, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                <span className="text-green-500 shrink-0 font-bold">+</span>{l}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-red-50 rounded-xl p-5 border border-red-200">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={14} className="text-red-600" />
            <h3 className="text-xs font-semibold text-red-700">Áreas de mejora</h3>
          </div>
          <ul className="space-y-2">
            {data.areasDesMejora.map((a, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                <span className="text-red-400 shrink-0 font-bold">!</span>{a}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-blue-50 rounded-xl p-5 border border-blue-200">
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb size={14} className="text-blue-600" />
            <h3 className="text-xs font-semibold text-blue-700">Oportunidades detectadas</h3>
          </div>
          <ul className="space-y-2">
            {(data.oportunidadesSemana ?? []).map((o, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                <span className="text-blue-500 shrink-0">→</span>{o}
              </li>
            ))}
          </ul>
        </div>
        <div className="bg-orange-50 rounded-xl p-5 border border-orange-200">
          <div className="flex items-center gap-2 mb-3">
            <Shield size={14} className="text-orange-600" />
            <h3 className="text-xs font-semibold text-orange-700">Riesgos identificados</h3>
          </div>
          <ul className="space-y-2">
            {(data.riesgosSemana ?? []).map((r, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                <span className="text-orange-500 shrink-0">!</span>{r}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Patrones + Temas negativos */}
      {((data.patronesDetectados ?? []).length > 0 || (data.temasMasNegativo ?? []).length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {(data.patronesDetectados ?? []).length > 0 && (
            <div className="bg-white rounded-xl p-5 border border-gray-200">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp size={14} className="text-indigo-500" />
                <h3 className="text-xs font-semibold text-gray-700">Patrones de audiencia detectados</h3>
              </div>
              <ul className="space-y-2">
                {data.patronesDetectados.map((p, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                    <span className="text-indigo-500 shrink-0">→</span>{p}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {(data.temasMasNegativo ?? []).length > 0 && (
            <div className="bg-white rounded-xl p-5 border border-gray-200">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle size={14} className="text-red-500" />
                <h3 className="text-xs font-semibold text-gray-700">Temas con sentimiento negativo</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {data.temasMasNegativo.map((t) => (
                  <span key={t} className="text-xs bg-red-50 text-red-700 border border-red-200 px-2.5 py-1 rounded-lg">{t}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Estrategia próxima semana */}
      <div className="bg-indigo-50 rounded-xl p-5 border border-indigo-200">
        <div className="flex items-center gap-2 mb-4">
          <Target size={14} className="text-indigo-600" />
          <h3 className="text-sm font-semibold text-indigo-700">Plan estratégico — próxima semana</h3>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div>
            <p className="text-xs font-semibold text-indigo-600 mb-2">Acciones</p>
            <ul className="space-y-2">
              {data.estrategiaProxSemana.map((e, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                  <span className="w-4 h-4 rounded-full bg-indigo-500 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">{i + 1}</span>
                  {e}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold text-indigo-600 mb-2">Mensajes clave a reforzar</p>
            <ul className="space-y-2">
              {(data.mensajesClave ?? []).map((m, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                  <span className="text-indigo-400 shrink-0">✦</span>{m}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold text-indigo-600 mb-2">Contenido recomendado</p>
            <ul className="space-y-2">
              {(data.contenidoRecomendado ?? []).map((c, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-gray-700">
                  <span className="text-indigo-400 shrink-0">→</span>{c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Publicación más alcance */}
      {data.publicacionMasAlcance && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <Zap size={13} className="text-yellow-600" />
            <p className="text-xs font-semibold text-yellow-700">Publicación con mayor potencial de alcance</p>
          </div>
          <p className="text-sm text-gray-700">{data.publicacionMasAlcance}</p>
        </div>
      )}

      {/* Detalle por publicación — colapsable */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Análisis detallado por publicación</h3>
        <div className="space-y-3">
          {data.publicaciones.map((p, i) => (
            <PublicacionCard key={p.id} p={p} index={i} />
          ))}
        </div>
      </div>
    </div>
  );
}
