"use client";

import { useEffect, useState } from "react";
import { Loader2, CheckCheck } from "lucide-react";

interface Alerta {
  id: string;
  nivel: "CRITICAL" | "WARNING" | "INFO";
  titulo: string;
  desc: string;
  createdAt: string;
}

const styles: Record<string, { border: string; dot: string; badge: string }> = {
  CRITICAL: { border: "border-red-300",    dot: "bg-red-500",    badge: "bg-red-100 text-red-700" },
  WARNING:  { border: "border-yellow-300", dot: "bg-yellow-500", badge: "bg-yellow-100 text-yellow-700" },
  INFO:     { border: "border-blue-300",   dot: "bg-blue-500",   badge: "bg-blue-100 text-blue-700" },
};

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `hace ${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `hace ${hrs}h`;
  return `hace ${Math.floor(hrs / 24)}d`;
}

export default function AlertPanel() {
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/alertas")
      .then((r) => r.json())
      .then((data) => { setAlertas(data); setLoading(false); });
  }, []);

  async function resolver(id: string) {
    await fetch(`/api/alertas/${id}`, { method: "PATCH" });
    setAlertas((prev) => prev.filter((a) => a.id !== id));
  }

  return (
    <div className="bg-white rounded-xl p-5 border border-gray-200">
      <h2 className="text-sm font-semibold text-gray-700 mb-4">Alertas Tempranas</h2>

      {loading ? (
        <div className="flex justify-center py-4">
          <Loader2 size={20} className="animate-spin text-gray-400" />
        </div>
      ) : alertas.length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-4">Sin alertas activas</p>
      ) : (
        <div className="space-y-3">
          {alertas.map((a) => {
            const s = styles[a.nivel];
            return (
              <div key={a.id} className={`rounded-lg p-3 border bg-gray-100 ${s.border}`}>
                <div className="flex items-start gap-2">
                  <span className={`mt-1 w-2 h-2 rounded-full shrink-0 ${s.dot}`} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-gray-900">{a.titulo}</p>
                      <span className={`text-xs px-1.5 py-0.5 rounded shrink-0 ${s.badge}`}>{a.nivel}</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">{a.desc}</p>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-xs text-gray-400">{timeAgo(a.createdAt)}</p>
                      <button
                        onClick={() => resolver(a.id)}
                        className="text-xs text-gray-400 hover:text-green-600 transition-colors flex items-center gap-1"
                      >
                        <CheckCheck size={11} /> Resolver
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
