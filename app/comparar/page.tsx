import AnalizadorMultiple from "@/components/AnalizadorMultiple";

export default function CompararPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Reporte Semanal de Publicaciones</h1>
        <p className="text-gray-500 text-sm mt-1">
          Carga las publicaciones de la semana con sus URLs, capturas y comentarios para generar un reporte ejecutivo
        </p>
      </div>
      <AnalizadorMultiple />
    </div>
  );
}
