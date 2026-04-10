import PublicacionesAnalyzer from "@/components/PublicacionesAnalyzer";

export default function PublicacionesPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Análisis de Publicaciones</h1>
        <p className="text-gray-500 text-sm mt-1">
          Sube una captura, pega una URL o escribe el texto de una publicación para obtener análisis estratégico con IA
        </p>
      </div>
      <PublicacionesAnalyzer />
    </div>
  );
}
