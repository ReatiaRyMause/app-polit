"use client";

import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { Trophy, TrendingDown, TrendingUp, Target, Lightbulb, AlertTriangle } from "lucide-react";
import type { ComparacionResultado } from "@/app/api/publicaciones/comparar/route";

const TT = {
  contentStyle: { backgroundColor: "#ffffff", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 11 },
  labelStyle:   { color: "#111827" },
};

const COLORS = ["#6366f1","#22c55e","#f59e0b","#ef4444","#8b5cf6","#06b6d4","#f97316","#ec4899"];

function sentColor(s: number) {
  return s > 0.1 ? "#16a34a" : s < -0.1 ? "#dc2626" : "#ca8a04";
}

function scoreColor(n: number) {
  return n >= 7 ? "#16a34a" : n >= 4 ? "#ca8a04" : "#dc2626";
}

export default function ComparacionDashboard({ data }: { data: ComparacionResultado }) {
  const { publicaciones: pubs } = data;
  const sorted = [...pubs].sort((a, b) => b.puntuacion - a.puntuacion);

  // Datos para radar comparativo
  const radarData = ["puntuacion", "sentimiento_norm"].map((key) => {
    const row: Record<string, any> = { metric: key === "puntuacion" ? "Puntuación" : "Sentimiento" };
    pubs.forEach((p) => {
      row[p.label] = key === "puntuacion" ? p.puntuacion : Math.round(((p.sentimiento + 1) / 2) * 10);
    });
    return row;
  });

  // Datos para barras de puntuación
  const barData = sorted.map((p, i) => ({
    name: p.label.slice(0, 18),
    puntuacion: p.puntuacion,
    fill: COLORS[i % COLORS.length],
  }));

  const mejor = pubs.find((p) => p.id === data.mejorPublicacion);
  const peor  = pubs.find((p) => p.id === data.peorPublicacion);

  return (
    <div className="space-y-4">
      {/* KPIs globales */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl p-4 border border-gray-200">
          <p className="text-xs text-gray-500">Publicaciones analizadas</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{pubs.length}</p>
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
            <p className="text-xs text-green-700 font-medium">Mejor</p>
          </div>
          <p className="text-sm font-bold text-green-800 truncate">{mejor?.label}</p>
          <p className="text-xs text-green-600">{mejor?.puntuacion}/10</p>
        </div>
        <div className="bg-red-50 rounded-xl p-4 border border-red-200">
          <div className="flex items-center gap-1.5 mb-1">
            <TrendingDown size={13} className="text-red-600" />
            <p className="text-xs text-red-700 font-medium">Necesita mejora</p>
          </div>
          <p className="text-sm font-bold text-red-800 truncate">{peor?.label}</p>
          <p className="text-xs text-red-600">{peor?.puntuacion}/10</p>
        </div>
      </div>

      {/* Ranking + Gráfica */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Ranking */}
        <div className="bg-white rounded-xl p-5 border border-gray-200">
          <h3 className="text-xs font-semibold text-gray-500 mb-4">Ranking por puntuación</h3>
          <div className="space-y-3">
            {sorted.map((p, i) => (
              <div key={p.id} className={`flex items-center gap-3 p-3 rounded-xl border ${i === 0 ? "bg-green-50 border-green-200" : i === sorted.length - 1 ? "bg-red-50 border-red-200" : "bg-gray-50 border-gray-200"}`}>
                <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${i === 0 ? "bg-green-500 text-white" : i === sorted.length - 1 ? "bg-red-500 text-white" : "bg-gray-300 text-gray-700"}`}>
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{p.label}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-gray-500">{p.fuente}</span>
                    <span className="text-xs text-gray-400">·</span>
                    <span className="text-xs capitalize text-gray-500">{p.emocionPrincipal}</span>
                    <span className="text-xs text-gray-400">·</span>
                    <span className="text-xs" style={{ color: sentColor(p.sentimiento) }}>
                      {p.sentimiento > 0 ? "+" : ""}{p.sentimiento.toFixed(2)}
                    </span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xl font-bold" style={{ color: scoreColor(p.puntuacion) }}>{p.puntuacion}</p>
                  <p className="text-xs text-gray-400">/ 10</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Barras comparativas */}
        <div className="bg-white rounded-xl p-5 border border-gray-200">
          <h3 className="text-xs font-semibold text-gray-500 mb-4">Comparativa de puntuaciones</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={barData} layout="vertical" margin={{ left: 4, right: 16 }}>
              <XAxis type="number" domain={[0, 10]} tick={{ fill: "#6b7280", fontSize: 10 }} />
              <YAxis type="category" dataKey="name" tick={{ fill: "#374151", fontSize: 10 }} width={100} />
              <Tooltip {...TT} />
              <Bar dataKey="puntuacion" radius={[0, 4, 4, 0]} name="Puntuación">
                {barData.map((d, i) => <Cell key={i} fill={d.fill} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Tarjetas individuales */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {pubs.map((p, i) => (
          <div key={p.id} className="bg-white rounded-xl p-4 border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0"
                  style={{ backgroundColor: COLORS[i % COLORS.length] }}>
                  {i + 1}
                </span>
                <p className="text-sm font-semibold text-gray-900 truncate">{p.label}</p>
              </div>
              <span className="text-lg font-bold" style={{ color: scoreColor(p.puntuacion) }}>{p.puntuacion}</span>
            </div>

            <p className="text-xs text-gray-500 line-clamp-2 mb-3 leading-relaxed">{p.texto.slice(0, 120)}...</p>

            <div className="flex flex-wrap gap-1 mb-3">
              {p.temas.slice(0, 3).map((t) => (
                <span key={t} className="text-xs bg-indigo-50 text-indigo-600 border border-indigo-200 px-2 py-0.5 rounded-full">{t}</span>
              ))}
            </div>

            <div className="space-y-1.5">
              {p.fortalezas.slice(0, 1).map((f, fi) => (
                <p key={fi} className="text-xs text-green-700 flex items-start gap-1.5">
                  <span className="text-green-500 shrink-0 mt-0.5">+</span>{f}
                </p>
              ))}
              {p.debilidades.slice(0, 1).map((d, di) => (
                <p key={di} className="text-xs text-red-600 flex items-start gap-1.5">
                  <span className="text-red-400 shrink-0 mt-0.5">−</span>{d}
                </p>
              ))}
            </div>

            {p.recomendacion && (
              <div className="mt-3 bg-indigo-50 border border-indigo-100 rounded-lg p-2.5">
                <p className="text-xs text-indigo-700 leading-relaxed">→ {p.recomendacion}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Análisis global */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {data.temasComunes.length > 0 && (
          <div className="bg-white rounded-xl p-5 border border-gray-200">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp size={14} className="text-blue-500" />
              <h3 className="text-xs font-semibold text-gray-700">Temas comunes</h3>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {data.temasComunes.map((t) => (
                <span key={t} className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2 py-1 rounded-lg">{t}</span>
              ))}
            </div>
          </div>
        )}

        {data.patronesDetectados.length > 0 && (
          <div className="bg-white rounded-xl p-5 border border-gray-200">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle size={14} className="text-yellow-500" />
              <h3 className="text-xs font-semibold text-gray-700">Patrones detectados</h3>
            </div>
            <ul className="space-y-1.5">
              {data.patronesDetectados.map((p, i) => (
                <li key={i} className="text-xs text-gray-600 flex items-start gap-1.5">
                  <span className="text-yellow-500 shrink-0">→</span>{p}
                </li>
              ))}
            </ul>
          </div>
        )}

        {data.recomendacionGeneral && (
          <div className="bg-indigo-50 rounded-xl p-5 border border-indigo-200">
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb size={14} className="text-indigo-600" />
              <h3 className="text-xs font-semibold text-indigo-700">Recomendación general</h3>
            </div>
            <p className="text-sm text-gray-700 leading-relaxed">{data.recomendacionGeneral}</p>
          </div>
        )}
      </div>
    </div>
  );
}
