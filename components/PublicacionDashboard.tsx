"use client";

import {
  RadialBarChart, RadialBar, PieChart, Pie, Cell,
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
} from "recharts";
import { TrendingUp, Target, AlertTriangle, CheckCircle, Zap, MessageSquare, Users } from "lucide-react";
import { ReactionIcons, REACTION_CONFIG } from "./ReactionIcons";
import type { PublicacionAnalisis } from "@/app/api/publicaciones/analizar/route";

const TT = {
  contentStyle: { backgroundColor: "#111827", border: "1px solid #374151", borderRadius: 8, fontSize: 11 },
  labelStyle:   { color: "#e5e7eb" },
};

const EMOCION_COLORS: Record<string, string> = {
  enojo:     "#ef4444", miedo:     "#f97316", esperanza: "#22c55e",
  orgullo:   "#6366f1", cinismo:   "#8b5cf6", neutral:   "#6b7280",
};

const PIE_COLORS = ["#6366f1","#22c55e","#f59e0b","#ef4444","#8b5cf6","#06b6d4"];

export default function PublicacionDashboard({ data }: { data: PublicacionAnalisis }) {
  const sentColor = data.sentimiento > 0.2 ? "#22c55e" : data.sentimiento < -0.2 ? "#ef4444" : "#f59e0b";
  const scoreColor = data.puntuacion >= 7 ? "#22c55e" : data.puntuacion >= 4 ? "#f59e0b" : "#ef4444";

  const radialData = [{ value: data.puntuacion * 10, fill: scoreColor }];

  return (
    <div className="space-y-4">
      {/* Fuente + texto extraído */}
      <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
        <div className="flex items-start gap-3">
          {data.thumbnail && (
            <img src={data.thumbnail} alt="thumbnail"
              className="w-20 h-14 object-cover rounded-lg shrink-0 border border-gray-700" />
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="text-xs bg-indigo-900 text-indigo-300 px-2 py-0.5 rounded font-medium">{data.fuente}</span>
              {data.autor && <span className="text-xs text-gray-400">por {data.autor}</span>}
              {data.fecha && (
                <span className="text-xs text-gray-600">
                  {new Date(data.fecha).toLocaleDateString("es-MX", { dateStyle: "medium" })}
                </span>
              )}
            </div>
            <p className="text-xs text-gray-400 line-clamp-3 leading-relaxed">{data.texto}</p>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Score general */}
        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 flex flex-col items-center">
          <p className="text-xs text-gray-400 mb-2">Puntuación</p>
          <div className="relative w-20 h-20">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart cx="50%" cy="50%" innerRadius="60%" outerRadius="90%"
                startAngle={210} endAngle={-30} data={radialData}>
                <RadialBar dataKey="value" cornerRadius={4} background={{ fill: "#1f2937" }} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xl font-bold" style={{ color: scoreColor }}>{data.puntuacion}</span>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-1">/ 10</p>
        </div>

        {/* Sentimiento */}
        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
          <p className="text-xs text-gray-400 mb-1">Sentimiento</p>
          <p className="text-3xl font-bold" style={{ color: sentColor }}>
            {data.sentimiento > 0 ? "+" : ""}{data.sentimiento.toFixed(2)}
          </p>
          <p className="text-xs mt-1" style={{ color: sentColor }}>{data.emocionPrincipal}</p>
          <div className="w-full bg-gray-800 rounded-full h-1.5 mt-2">
            <div className="h-1.5 rounded-full" style={{
              width: `${((data.sentimiento + 1) / 2) * 100}%`,
              backgroundColor: sentColor,
            }} />
          </div>
        </div>

        {/* Alcance */}
        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
          <p className="text-xs text-gray-400 mb-1">Alcance estimado</p>
          <p className="text-sm font-bold text-white capitalize">
            {data.alcanceEstimado.split("—")[0].trim()}
          </p>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
            {data.alcanceEstimado.split("—")[1]?.trim()}
          </p>
        </div>

        {/* Audiencia */}
        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
          <div className="flex items-center gap-1.5 mb-1">
            <Users size={12} className="text-indigo-400" />
            <p className="text-xs text-gray-400">Audiencia objetivo</p>
          </div>
          <p className="text-xs text-gray-300 leading-relaxed">{data.audienciaObjetivo}</p>
        </div>
      </div>

      {/* Emociones + Temas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Pie de emociones */}
        <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
          <h3 className="text-xs font-semibold text-gray-400 mb-4">Distribución de emociones</h3>
          <div className="flex items-center gap-4">
            <ResponsiveContainer width={140} height={140}>
              <PieChart>
                <Pie data={data.emociones} dataKey="porcentaje" cx="50%" cy="50%"
                  outerRadius={60} innerRadius={30}>
                  {data.emociones.map((e, i) => (
                    <Cell key={i} fill={EMOCION_COLORS[e.nombre] ?? PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip {...TT} formatter={(v) => [`${v}%`]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-1.5">
              {data.emociones.map((e, i) => (
                <div key={i} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: EMOCION_COLORS[e.nombre] ?? PIE_COLORS[i % PIE_COLORS.length] }} />
                    <span className="text-gray-300 capitalize">{e.nombre}</span>
                  </div>
                  <span className="font-bold text-gray-400">{e.porcentaje}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Temas */}
        <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
          <h3 className="text-xs font-semibold text-gray-400 mb-4">Temas identificados</h3>
          <div className="flex flex-wrap gap-2">
            {data.temas.map((t, i) => (
              <span key={i} className="text-xs px-3 py-1.5 rounded-lg font-medium"
                style={{ backgroundColor: `${PIE_COLORS[i % PIE_COLORS.length]}20`, color: PIE_COLORS[i % PIE_COLORS.length] }}>
                {t}
              </span>
            ))}
          </div>

          {/* Mensaje clave */}
          <div className="mt-4 bg-indigo-950 border border-indigo-800 rounded-lg p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <MessageSquare size={11} className="text-indigo-400" />
              <p className="text-xs text-indigo-300 font-medium">Mensaje clave</p>
            </div>
            <p className="text-xs text-gray-300 italic">"{data.mensajeClave}"</p>
          </div>
        </div>
      </div>

      {/* Reacciones */}
      {data.reacciones && Object.keys(data.reacciones).some((k) => (data.reacciones as any)[k] > 0) && (
        <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
          <h3 className="text-xs font-semibold text-gray-400 mb-4">Reacciones</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-2">
              {REACTION_CONFIG.map(({ key, label }) => {
                const val = (data.reacciones as any)?.[key] ?? 0;
                if (!val) return null;
                const total = Object.values(data.reacciones!).reduce((s: number, v: any) => s + (v || 0), 0);
                const pct   = total > 0 ? Math.round((val / total) * 100) : 0;
                const Icon  = ReactionIcons[key];
                return (
                  <div key={key} className="flex items-center gap-2">
                    <Icon size={20} />
                    <span className="text-xs text-gray-400 w-20 shrink-0">{label}</span>
                    <div className="flex-1 bg-gray-800 rounded-full h-2">
                      <div className="h-2 rounded-full bg-indigo-500" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="text-xs text-gray-300 w-10 text-right font-mono">{val.toLocaleString()}</span>
                    <span className="text-xs text-gray-600 w-8">{pct}%</span>
                  </div>
                );
              })}
            </div>
            {/* Interpretación */}
            {data.analisisReacciones && (
              <div className="bg-gray-800 rounded-lg p-3">
                <p className="text-xs font-semibold text-gray-400 mb-2">Interpretación estratégica</p>
                <p className="text-xs text-gray-300 leading-relaxed">{data.analisisReacciones}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Análisis de comentarios */}
      {data.analisisComentarios && data.analisisComentarios.length > 0 && (
        <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
          <h3 className="text-xs font-semibold text-gray-400 mb-4">Análisis de comentarios</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {data.analisisComentarios.map((c, i) => {
                const sentColor = c.sentimiento > 0.1 ? "#22c55e" : c.sentimiento < -0.1 ? "#ef4444" : "#f59e0b";
                return (
                  <div key={i} className="bg-gray-800 rounded-lg p-3 flex gap-3">
                    <div className="w-1 rounded-full shrink-0" style={{ backgroundColor: sentColor }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-gray-300 leading-relaxed">"{c.texto}"</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs px-1.5 py-0.5 rounded bg-gray-700 text-gray-400">{c.tema}</span>
                        <span className="text-xs font-mono" style={{ color: sentColor }}>
                          {c.sentimiento > 0 ? "+" : ""}{c.sentimiento.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            {data.resumenComentarios && (
              <div className="bg-indigo-950 border border-indigo-800 rounded-lg p-4">
                <p className="text-xs font-semibold text-indigo-300 mb-2">Síntesis de comentarios</p>
                <p className="text-xs text-gray-300 leading-relaxed">{data.resumenComentarios}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Fortalezas, Debilidades, Puntos de dolor */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle size={14} className="text-green-400" />
            <h3 className="text-xs font-semibold text-gray-300">Fortalezas</h3>
          </div>
          <ul className="space-y-2">
            {data.fortalezas.map((f, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-gray-300">
                <span className="text-green-400 mt-0.5 shrink-0">+</span>{f}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle size={14} className="text-red-400" />
            <h3 className="text-xs font-semibold text-gray-300">Debilidades</h3>
          </div>
          <ul className="space-y-2">
            {data.debilidades.map((d, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-gray-300">
                <span className="text-red-400 mt-0.5 shrink-0">−</span>{d}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
          <div className="flex items-center gap-2 mb-3">
            <Zap size={14} className="text-yellow-400" />
            <h3 className="text-xs font-semibold text-gray-300">Puntos de dolor</h3>
          </div>
          <ul className="space-y-2">
            {data.puntosDolorDetectados.map((p, i) => (
              <li key={i} className="flex items-start gap-2 text-xs text-gray-300">
                <span className="text-yellow-400 mt-0.5 shrink-0">!</span>{p}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recomendaciones */}
      <div className="bg-gray-900 rounded-xl p-5 border border-indigo-900">
        <div className="flex items-center gap-2 mb-5">
          <Target size={15} className="text-indigo-400" />
          <h3 className="text-sm font-semibold text-white">Recomendaciones para mejorar la publicación</h3>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {(Array.isArray(data.recomendaciones) ? data.recomendaciones : []).map((r, i) => {
            const rec = typeof r === "string"
              ? { titulo: `Recomendación ${i+1}`, descripcion: r as string, impacto: "medio" as const, esfuerzo: "medio" as const, ejemplo: undefined }
              : r;
            const impactoColor = rec.impacto === "alto" ? "text-green-400 bg-green-950 border-green-800" : rec.impacto === "medio" ? "text-yellow-400 bg-yellow-950 border-yellow-800" : "text-gray-400 bg-gray-800 border-gray-700";
            const esfuerzoColor = rec.esfuerzo === "bajo" ? "text-green-400" : rec.esfuerzo === "medio" ? "text-yellow-400" : "text-red-400";
            return (
              <div key={i} className="bg-gray-800 rounded-xl p-4 border border-gray-700 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-indigo-900 text-indigo-300 text-xs font-bold flex items-center justify-center shrink-0">{i + 1}</div>
                    <p className="text-sm font-semibold text-white">{rec.titulo}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded border shrink-0 ${impactoColor}`}>
                    impacto {rec.impacto}
                  </span>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">{rec.descripcion}</p>
                {rec.ejemplo && (
                  <div className="bg-indigo-950 border border-indigo-800 rounded-lg p-2.5">
                    <p className="text-xs text-indigo-400 font-medium mb-1">Ejemplo:</p>
                    <p className="text-xs text-gray-300 italic">"{rec.ejemplo}"</p>
                  </div>
                )}
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <span>Esfuerzo:</span>
                  <span className={esfuerzoColor}>{rec.esfuerzo}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Plan de acción */}
        {data.planAccion && (
          <div className="mt-5 space-y-3">
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Plan de Acción</h4>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              {[
                { key: "inmediato",  label: "Inmediato",    sub: "Esta semana",       color: "border-red-800 bg-red-950",    dot: "bg-red-500" },
                { key: "cortoplazo", label: "Corto plazo",  sub: "Próximas 2 semanas", color: "border-yellow-800 bg-yellow-950", dot: "bg-yellow-500" },
                { key: "medioplazo", label: "Mediano plazo", sub: "Próximo mes",       color: "border-green-800 bg-green-950",  dot: "bg-green-500" },
              ].map(({ key, label, sub, color, dot }) => {
                const acciones = (data.planAccion as any)?.[key] ?? [];
                return (
                  <div key={key} className={`rounded-xl p-4 border ${color}`}>
                    <div className="flex items-center gap-2 mb-3">
                      <span className={`w-2 h-2 rounded-full ${dot}`} />
                      <div>
                        <p className="text-xs font-semibold text-white">{label}</p>
                        <p className="text-xs text-gray-500">{sub}</p>
                      </div>
                    </div>
                    <ul className="space-y-2">
                      {acciones.map((a: string, i: number) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-gray-300">
                          <span className="text-gray-500 shrink-0 mt-0.5">{i + 1}.</span>
                          <span className="leading-relaxed">{a}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Llamada a la acción */}
        <div className="mt-4 bg-indigo-950 border border-indigo-800 rounded-xl p-4">
          <p className="text-xs text-indigo-300 font-medium mb-1">Llamada a la acción sugerida</p>
          <p className="text-sm text-white font-medium">{data.llamadaAccion}</p>
        </div>
      </div>
    </div>
  );
}
