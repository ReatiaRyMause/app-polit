import { ThumbsUp, ThumbsDown, Radio, AlertTriangle } from "lucide-react";
import StatCard from "@/components/StatCard";
import SentimentBar from "@/components/SentimentBar";
import ActivityFeed from "@/components/ActivityFeed";
import AIBriefing from "@/components/AIBriefing";
import AIInsights from "@/components/AIInsights";
import { db } from "@/lib/db";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

export default async function DashboardPage() {
  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const [totalMenciones, alertasActivas, sentimientoData] = await Promise.all([
    db.mencion.count({ where: { fecha: { gte: since24h } } }),
    db.alerta.count({ where: { resuelta: false } }),
    db.mencion.aggregate({
      where: { fecha: { gte: since24h } },
      _avg: { sentimiento: true },
    }),
  ]);

  const rawSent    = sentimientoData._avg.sentimiento;
  const sentPromedio = (rawSent == null || isNaN(Number(rawSent))) ? 0 : Number(rawSent);
  const aprobacion   = isNaN(sentPromedio) ? 50 : Math.round(((sentPromedio + 1) / 2) * 100);
  const sentStr      = isNaN(sentPromedio) ? "0.00" : sentPromedio.toFixed(2);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard General</h1>
        <p className="text-gray-500 text-sm mt-1">Inteligencia política en tiempo real</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Aprobación General"
          value={`${aprobacion}%`}
          delta="Basado en menciones IA"
          positive={aprobacion >= 50}
          icon={<ThumbsUp size={20} />}
        />
        <StatCard
          title="Menciones Hoy"
          value={totalMenciones.toLocaleString()}
          delta="Últimas 24h"
          positive
          icon={<Radio size={20} />}
        />
        <StatCard
          title="Sentimiento Promedio"
          value={sentStr}
          delta={sentPromedio >= 0 ? "Positivo" : "Negativo"}
          positive={sentPromedio >= 0}
          icon={<ThumbsDown size={20} />}
        />
        <StatCard
          title="Alertas Activas"
          value={String(alertasActivas)}
          delta={alertasActivas > 0 ? "Requieren atención" : "Sin alertas"}
          positive={alertasActivas === 0}
          icon={<AlertTriangle size={20} />}
        />
      </div>

      {/* AI Briefing */}
      <Suspense fallback={<div className="bg-white rounded-xl p-8 border border-gray-200 flex justify-center"><Loader2 size={20} className="animate-spin text-gray-400" /></div>}>
        <AIBriefing />
      </Suspense>

      {/* AI Insights + Sentiment */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Suspense fallback={<div className="bg-white rounded-xl p-8 border border-gray-200 flex justify-center"><Loader2 size={20} className="animate-spin text-gray-400" /></div>}>
          <AIInsights />
        </Suspense>

        <div className="bg-white rounded-xl p-5 border border-gray-200">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Sentimiento por Tema</h2>
          <div className="space-y-3">
            <SentimentBar label="Seguridad"       positive={45} neutral={30} negative={25} />
            <SentimentBar label="Economía"        positive={38} neutral={22} negative={40} />
            <SentimentBar label="Salud"           positive={60} neutral={25} negative={15} />
            <SentimentBar label="Transporte"      positive={28} neutral={20} negative={52} />
            <SentimentBar label="Agua / Servicios" positive={20} neutral={18} negative={62} />
          </div>
        </div>
      </div>

      {/* Ventana de Overton */}
      <div className="bg-white rounded-xl p-5 border border-gray-200">
        <h2 className="text-sm font-semibold text-gray-700 mb-4">Ventana de Overton — Temas Activos</h2>
        <div className="flex gap-2 flex-wrap">
          {[
            { label: "Impensable", color: "bg-red-50 text-red-700",       items: ["Amnistía total"] },
            { label: "Radical",    color: "bg-orange-50 text-orange-300", items: ["Renta básica universal"] },
            { label: "Aceptable",  color: "bg-yellow-50 text-yellow-700", items: ["Reforma policial", "Subsidio transporte"] },
            { label: "Sensato",    color: "bg-blue-50 text-blue-700",     items: ["Más alumbrado", "Empleo juvenil"] },
            { label: "Popular",    color: "bg-green-50 text-green-700",   items: ["Seguridad barrial", "Agua potable"] },
            { label: "Política",   color: "bg-indigo-50 text-indigo-700", items: ["Pavimentación", "Becas educativas"] },
          ].map(({ label, color, items }) => (
            <div key={label} className={`rounded-lg px-3 py-2 ${color} min-w-[120px]`}>
              <p className="text-xs font-bold mb-1">{label}</p>
              {items.map((i) => <p key={i} className="text-xs opacity-80">{i}</p>)}
            </div>
          ))}
        </div>
      </div>

      {/* Activity Feed */}
      <Suspense fallback={<div className="bg-white rounded-xl p-8 border border-gray-200 flex justify-center"><Loader2 size={20} className="animate-spin text-gray-400" /></div>}>
        <div className="bg-white rounded-xl p-5 border border-gray-200">
          <h2 className="text-sm font-semibold text-gray-700 mb-4">Actividad Reciente</h2>
          <ActivityFeed />
        </div>
      </Suspense>
    </div>
  );
}
