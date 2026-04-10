const sources = [
  { tipo: "Opinión Pública", fuente: "X API v2 / Reddit API", utilidad: "Texto crudo para análisis de sentimientos con LLMs" },
  { tipo: "Búsquedas", fuente: "Google Trends / SerpApi", utilidad: "Tendencias de búsqueda por región en tiempo real" },
  { tipo: "Geográficos", fuente: "Google Maps API / OpenStreetMap", utilidad: "Geocodificación de quejas para mapas de calor" },
  { tipo: "Electorales", fuente: "Datos Abiertos INE/INEGI", utilidad: "Entrenamiento de modelos de predicción electoral" },
  { tipo: "Psicográficos", fuente: "Meta Ad Library API", utilidad: "Narrativas de opositores y reacción ciudadana" },
];

export default function DataSourceTable() {
  return (
    <div className="bg-white rounded-xl p-5 border border-gray-200">
      <h2 className="text-sm font-semibold text-gray-700 mb-4">Fuentes Técnicas y APIs</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-gray-400 text-xs border-b border-gray-200">
              <th className="text-left pb-2 font-medium">Tipo de Dato</th>
              <th className="text-left pb-2 font-medium">Fuente / API</th>
              <th className="text-left pb-2 font-medium">Utilidad Técnica</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {sources.map((s) => (
              <tr key={s.tipo}>
                <td className="py-2.5 text-indigo-600 font-medium text-xs">{s.tipo}</td>
                <td className="py-2.5 text-gray-700 text-xs font-mono">{s.fuente}</td>
                <td className="py-2.5 text-gray-500 text-xs">{s.utilidad}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
