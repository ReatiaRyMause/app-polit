"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, Cell,
} from "recharts";
import type { GeoFilterValue } from "./GeoFilter";

const TT = {
  contentStyle: { backgroundColor: "#ffffff", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 11 },
  labelStyle: { color: "#111827" },
  cursor: { fill: "rgba(99,102,241,0.08)" },
};

const ZONA_COLORS: Record<string, string> = {
  URBANA: "#3b82f6", RURAL: "#22c55e", MIXTA: "#6366f1",
};

export default function SegmentacionChartsClient({ geo }: { geo: GeoFilterValue }) {
  const [data,    setData]    = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (geo.estado)    params.set("estado",    geo.estado);
    if (geo.municipio) params.set("municipio", geo.municipio);

    fetch(`/api/segmentacion/charts?${params}`)
      .then((r) => r.json())
      .then((d) => { setData(d); setLoading(false); });
  }, [geo]);

  if (loading) return (
    <div className="flex justify-center py-8">
      <Loader2 size={20} className="animate-spin text-gray-400" />
    </div>
  );

  if (!data) return null;

  const { temasPorZona = [], emocionesData = [], topKeywords = [] } = data;
  const hasDatos = temasPorZona.length > 0;

  if (!hasDatos) {
    return (
      <div className="bg-white rounded-xl p-8 border border-gray-200 text-center">
        <p className="text-gray-500 text-sm">Sin datos de menciones aún</p>
        <p className="text-gray-400 text-xs mt-1">Ejecuta el pipeline en Social Listening para ver análisis</p>
      </div>
    );
  }

  const zonas = ["URBANA", "RURAL"];
  const temasUnicos = [...new Set(temasPorZona.map((t: any) => t.tema))].slice(0, 6) as string[];
  const radarData = temasUnicos.map((tema) => {
    const row: Record<string, any> = { tema };
    zonas.forEach((z) => {
      const found = temasPorZona.find((t: any) => t.tema === tema && t.zona === z);
      row[z] = found?._count.id ?? 0;
    });
    return row;
  });

  const emocionesUnicas = [...new Set(emocionesData.map((e: any) => e.emocion))] as string[];
  const emocionesChart = emocionesUnicas.map((emocion) => {
    const row: Record<string, any> = { emocion };
    zonas.forEach((z) => {
      const found = emocionesData.find((e: any) => e.emocion === emocion && e.zona === z);
      row[z] = found?._count.id ?? 0;
    });
    return row;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {/* Radar temas por zona */}
      <div className="bg-white rounded-xl p-5 border border-gray-200">
        <h3 className="text-xs font-semibold text-gray-500 mb-4">Temas por zona — últimos 7 días</h3>
        <ResponsiveContainer width="100%" height={220}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="#e5e7eb" />
            <PolarAngleAxis dataKey="tema" tick={{ fill: "#6b7280", fontSize: 9 }} />
            {zonas.map((z) => (
              <Radar key={z} name={z} dataKey={z} stroke={ZONA_COLORS[z]}
                fill={ZONA_COLORS[z]} fillOpacity={0.15} strokeWidth={2} />
            ))}
            <Tooltip {...TT} />
          </RadarChart>
        </ResponsiveContainer>
        <div className="flex gap-3 justify-center mt-1">
          {zonas.map((z) => (
            <span key={z} className="flex items-center gap-1 text-xs text-gray-500">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: ZONA_COLORS[z] }} />
              {z}
            </span>
          ))}
        </div>
      </div>

      {/* Emociones por zona */}
      <div className="bg-white rounded-xl p-5 border border-gray-200">
        <h3 className="text-xs font-semibold text-gray-500 mb-4">Emociones detectadas por zona</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={emocionesChart} layout="vertical" margin={{ left: 4, right: 8 }}>
            <XAxis type="number" tick={{ fill: "#6b7280", fontSize: 9 }} allowDecimals={false} />
            <YAxis type="category" dataKey="emocion" tick={{ fill: "#374151", fontSize: 10 }} width={64} />
            <Tooltip {...TT} />
            {zonas.map((z) => (
              <Bar key={z} dataKey={z} stackId="a" fill={ZONA_COLORS[z]} name={z}
                radius={z === "RURAL" ? [0, 3, 3, 0] : [0, 0, 0, 0]} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Keywords urgencia */}
      <div className="bg-white rounded-xl p-5 border border-gray-200">
        <h3 className="text-xs font-semibold text-gray-500 mb-4">Keywords por urgencia</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart
            data={topKeywords.map((k: any) => ({ name: k.palabra.slice(0, 16), urgencia: k.urgencia, zona: k.zona }))}
            layout="vertical" margin={{ left: 4, right: 8 }}>
            <XAxis type="number" domain={[0, 10]} tick={{ fill: "#6b7280", fontSize: 9 }} />
            <YAxis type="category" dataKey="name" tick={{ fill: "#374151", fontSize: 9 }} width={90} />
            <Tooltip {...TT} />
            <Bar dataKey="urgencia" radius={[0, 3, 3, 0]} name="Urgencia">
              {topKeywords.map((k: any, i: number) => (
                <Cell key={i} fill={k.urgencia >= 8 ? "#ef4444" : k.urgencia >= 6 ? "#f59e0b" : "#22c55e"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
