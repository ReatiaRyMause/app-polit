"use client";

import { useState } from "react";
import {
  Sparkles, Loader2, RefreshCw, AlertTriangle, TrendingUp,
  Shield, Lightbulb, MessageSquare, Zap, Target, Brain, ChevronDown, ChevronUp,
} from "lucide-react";
import type { SocialAnalysis } from "@/app/api/ai/social-analysis/route";
import type { GeoFilterValue } from "./GeoFilter";

const ESTADO_CONFIG = {
  critico:   { label: "Crítico",   color: "text-red-600",    bg: "bg-red-50 border-red-200",    dot: "bg-red-500" },
  negativo:  { label: "Negativo",  color: "text-orange-600", bg: "bg-orange-50 border-orange-200", dot: "bg-orange-500" },
  neutral:   { label: "Neutral",   color: "text-yellow-600", bg: "bg-yellow-50 border-yellow-200", dot: "bg-yellow-500" },
  positivo:  { label: "Positivo",  color: "text-green-600",  bg: "bg-green-50 border-green-200",  dot: "bg-green-500" },
  excelente: { label: "Excelente", color: "text-indigo-600", bg: "bg-indigo-50 border-indigo-200", dot: "bg-indigo-500" },
};

function Section({ icon, title, color, children, defaultOpen = true }: {
  icon: React.ReactNode; title: string; color: string;
  children: React.ReactNode; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <button onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors">
        <div className="flex items-center gap-2">
          <span className={color}>{icon}</span>
          <span className="text-sm font-semibold text-gray-800">{title}</span>
        </div>
        {open ? <ChevronUp size={14} className="text-gray-400" /> : <ChevronDown size={14} className="text-gray-400" />}
      </button>
      {open && <div className="px-4 pb-4 border-t border-gray-100">{children}</div>}
    </div>
  );
}

function ListItems({ items, color, icon }: { items: string[]; color: string; icon: string }) {
  return (
    <ul className="space-y-2 mt-3">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
          <span className={`shrink-0 mt-0.5 font-bold ${color}`}>{icon}</span>
          <span className="leading-relaxed">{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function SocialAIAnalysis({ geo }: { geo?: GeoFilterValue }) {
  const [data,    setData]    = useState<SocialAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");

  async function generate() {
    setLoading(true); setError("");
    const params = new URLSearchParams();
    if (geo?.estado)    params.set("estado",    geo.estado);
    if (geo?.municipio) params.set("municipio", geo.municipio);
    const res = await fetch(`/api/ai/social-analysis?${params}`);
    if (res.ok) setData(await res.json());
    else setError("Error generando análisis");
    setLoading(false);
  }

  const estado = data?.estadoGeneral ? ESTADO_CONFIG[data.estadoGeneral] : null;

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <Brain size={18} className="text-indigo-500" />
          <div>
            <h2 className="text-sm font-semibold text-gray-900">Análisis Estratégico IA</h2>
            <p className="text-xs text-gray-400 mt-0.5">Basado en los últimos 7 días de social listening</p>
          </div>
        </div>
        <button onClick={generate} disabled={loading}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs px-4 py-2 rounded-lg transition-colors font-medium">
          {loading ? <Loader2 size={13} className="animate-spin" /> : <Sparkles size={13} />}
          {loading ? "Analizando..." : data ? "Actualizar" : "Generar análisis"}
        </button>
      </div>

      {/* Content */}
      <div className="p-5">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-xs text-red-600 mb-4">
            {error}
          </div>
        )}

        {!data && !loading && (
          <div className="text-center py-10">
            <Brain size={32} className="mx-auto mb-3 text-gray-300" />
            <p className="text-sm text-gray-500">Genera un análisis estratégico completo de los datos de social listening</p>
            <p className="text-xs text-gray-400 mt-1">Incluye patrones, oportunidades, riesgos y sugerencias de discurso</p>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center py-10 gap-3">
            <Loader2 size={28} className="animate-spin text-indigo-500" />
            <p className="text-sm text-gray-500">Analizando datos con IA...</p>
            <div className="w-48 bg-gray-100 rounded-full h-1.5 overflow-hidden">
              <div className="h-1.5 bg-indigo-500 rounded-full animate-pulse w-3/4" />
            </div>
          </div>
        )}

        {data && !loading && (
          <div className="space-y-4">
            {/* Estado general + resumen */}
            <div className={`rounded-xl p-4 border ${estado?.bg}`}>
              <div className="flex items-center gap-2 mb-2">
                <span className={`w-2.5 h-2.5 rounded-full ${estado?.dot}`} />
                <span className={`text-xs font-bold uppercase tracking-wide ${estado?.color}`}>
                  Estado: {estado?.label}
                </span>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">{data.resumenEjecutivo}</p>
            </div>

            {/* Temas urgentes */}
            {data.temasUrgentes?.length > 0 && (
              <Section icon={<Zap size={15} />} title="Temas Urgentes" color="text-red-500">
                <div className="space-y-2 mt-3">
                  {data.temasUrgentes.map((t, i) => {
                    const urgColor = t.urgencia >= 8 ? "bg-red-500" : t.urgencia >= 6 ? "bg-yellow-500" : "bg-green-500";
                    return (
                      <div key={i} className="flex items-start gap-3 bg-gray-50 rounded-lg p-3">
                        <div className="flex flex-col items-center gap-1 shrink-0">
                          <div className={`w-8 h-8 rounded-full ${urgColor} flex items-center justify-center text-white text-xs font-bold`}>
                            {t.urgencia}
                          </div>
                          <span className="text-xs text-gray-400">{t.zona}</span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-800">{t.tema}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{t.descripcion}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Section>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Patrones */}
              <Section icon={<TrendingUp size={15} />} title="Patrones detectados" color="text-blue-500">
                <ListItems items={data.patrones ?? []} color="text-blue-500" icon="→" />
              </Section>

              {/* Oportunidades */}
              <Section icon={<Lightbulb size={15} />} title="Oportunidades" color="text-green-500">
                <ListItems items={data.oportunidades ?? []} color="text-green-500" icon="+" />
              </Section>

              {/* Riesgos */}
              <Section icon={<AlertTriangle size={15} />} title="Riesgos identificados" color="text-red-500">
                <ListItems items={data.riesgos ?? []} color="text-red-500" icon="!" />
              </Section>

              {/* Sugerencias de discurso */}
              <Section icon={<MessageSquare size={15} />} title="Sugerencias de discurso" color="text-indigo-500">
                <ListItems items={data.sugerenciasDiscurso ?? []} color="text-indigo-500" icon="✦" />
              </Section>
            </div>

            {/* Acciones inmediatas */}
            <Section icon={<Target size={15} />} title="Acciones inmediatas (próximas 48h)" color="text-orange-500">
              <div className="space-y-2 mt-3">
                {(data.accionesInmediatas ?? []).map((a, i) => (
                  <div key={i} className="flex items-start gap-3 bg-orange-50 border border-orange-100 rounded-lg px-3 py-2.5">
                    <span className="w-5 h-5 rounded-full bg-orange-500 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <p className="text-sm text-gray-700 leading-relaxed">{a}</p>
                  </div>
                ))}
              </div>
            </Section>

            {/* Predicción */}
            {data.prediccion && (
              <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp size={14} className="text-indigo-500" />
                  <p className="text-xs font-semibold text-indigo-700">Predicción — próximos 7 días</p>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">{data.prediccion}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
