"use client";

import { useState } from "react";
import { Clock, Copy, CheckCircle, ExternalLink, Play, Loader2 } from "lucide-react";

export default function CronConfig() {
  const [copied,  setCopied]  = useState(false);
  const [testing, setTesting] = useState(false);
  const [result,  setResult]  = useState<any>(null);

  const baseUrl  = typeof window !== "undefined" ? window.location.origin : "https://tu-dominio.com";
  const endpoint = `${baseUrl}/api/cron/pipeline`;
  const curlCmd  = `curl -H "Authorization: Bearer TU_CRON_SECRET" ${endpoint}`;

  function copy(text: string) {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function testNow() {
    setTesting(true);
    setResult(null);
    const res  = await fetch("/api/pipeline/run", { method: "POST" });
    const data = await res.json();
    setResult(data);
    setTesting(false);
  }

  return (
    <div className="bg-white rounded-xl p-5 border border-gray-200 space-y-5">
      <div className="flex items-center gap-2">
        <Clock size={16} className="text-indigo-500" />
        <h2 className="text-sm font-semibold text-gray-900">Pipeline Automático</h2>
      </div>

      {/* Endpoint */}
      <div>
        <p className="text-xs text-gray-500 mb-2">Endpoint del cron</p>
        <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2.5 border border-gray-300">
          <code className="text-xs text-indigo-600 flex-1 truncate">{endpoint}</code>
          <button onClick={() => copy(endpoint)} className="text-gray-400 hover:text-gray-900 transition-colors shrink-0">
            {copied ? <CheckCircle size={14} className="text-green-600" /> : <Copy size={14} />}
          </button>
        </div>
      </div>

      {/* Instrucciones */}
      <div className="space-y-3">
        <p className="text-xs font-semibold text-gray-500">Configuración</p>

        {/* Localhost */}
        <div className="bg-gray-100 rounded-lg p-3 space-y-2">
          <p className="text-xs text-gray-900 font-medium">En localhost — node-cron (ya activo)</p>
          <p className="text-xs text-gray-500">
            El scheduler corre automáticamente con <code className="text-indigo-600">npm run dev</code>.
            Cambia el intervalo con <code className="text-indigo-600">CRON_SCHEDULE</code> en tu .env.
          </p>
          <div className="bg-white rounded px-3 py-2 space-y-1">
            {[
              { label: "Cada hora",          value: "0 * * * *" },
              { label: "Cada 4 horas",       value: "0 */4 * * *" },
              { label: "Cada 5 min (prueba)", value: "*/5 * * * *" },
            ].map(({ label, value }) => (
              <div key={value} className="flex justify-between text-xs">
                <span className="text-gray-500">{label}</span>
                <code className="text-indigo-600">{value}</code>
              </div>
            ))}
          </div>
        </div>

        {/* Producción */}
        <div className="bg-gray-100 rounded-lg p-3 space-y-2">
          <p className="text-xs text-gray-900 font-medium">En producción — cron-job.org (gratis)</p>
          <ol className="text-xs text-gray-500 space-y-1 list-decimal list-inside">
            <li>Crea cuenta en cron-job.org</li>
            <li>Crea un job con la URL del endpoint</li>
            <li>Header: <code className="text-indigo-600">Authorization: Bearer TU_CRON_SECRET</code></li>
            <li>Configura el intervalo deseado</li>
          </ol>
          <a href="https://cron-job.org" target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-indigo-500 hover:text-indigo-600 transition-colors">
            <ExternalLink size={11} /> Ir a cron-job.org
          </a>
        </div>

        {/* Curl */}
        <div className="bg-gray-100 rounded-lg p-3 space-y-2">
          <p className="text-xs text-gray-900 font-medium">Prueba manual con curl</p>
          <div className="flex items-start gap-2 bg-white rounded px-3 py-2">
            <code className="text-xs text-green-700 flex-1 break-all">{curlCmd}</code>
            <button onClick={() => copy(curlCmd)} className="text-gray-400 hover:text-gray-900 transition-colors shrink-0 mt-0.5">
              <Copy size={12} />
            </button>
          </div>
        </div>
      </div>

      {/* Intervalos */}
      <div>
        <p className="text-xs font-semibold text-gray-500 mb-2">Intervalos recomendados</p>
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: "Campaña activa",   interval: "Cada hora",     color: "border-red-200 bg-red-50" },
            { label: "Monitoreo normal", interval: "Cada 4 horas",  color: "border-yellow-200 bg-yellow-50" },
            { label: "Mantenimiento",    interval: "Cada 12 horas", color: "border-gray-300 bg-gray-100" },
          ].map(({ label, interval, color }) => (
            <div key={label} className={`rounded-lg p-2.5 border ${color} text-center`}>
              <p className="text-xs text-gray-700 font-medium">{label}</p>
              <p className="text-xs text-gray-500 mt-0.5">{interval}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Test */}
      <div className="border-t border-gray-200 pt-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs text-gray-500">Ejecutar pipeline ahora</p>
          <button onClick={testNow} disabled={testing}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs px-3 py-1.5 rounded-lg transition-colors">
            {testing ? <Loader2 size={12} className="animate-spin" /> : <Play size={12} />}
            {testing ? "Ejecutando..." : "Ejecutar"}
          </button>
        </div>

        {result && (
          <div className="bg-gray-100 rounded-lg p-3 space-y-1">
            <p className="text-xs text-green-700 font-medium">
              ✓ {result.results?.reduce((s: number, r: any) => s + r.saved, 0) ?? 0} menciones guardadas
            </p>
            {result.results?.map((r: any) => (
              <div key={r.keyword} className="flex justify-between text-xs text-gray-500">
                <span>"{r.keyword}"</span>
                <span>{r.saved} guardadas</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
