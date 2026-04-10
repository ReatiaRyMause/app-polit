import { db } from "@/lib/db";
import { auth } from "@/auth";
import SegmentacionWithGeoFilter from "@/components/SegmentacionWithGeoFilter";
import DataSourceTable from "@/components/DataSourceTable";

export default async function SegmentacionPage() {
  const session = await auth();
  const canEdit = ["ADMIN", "ESTRATEGA"].includes((session?.user as any)?.role);

  const segmentos = await db.segmento.findMany({ orderBy: { prioridad: "asc" } });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Micro y Macro Segmentación</h1>
        <p className="text-gray-500 text-sm mt-1">Triangulación de datos reales para estrategia de campaña</p>
      </div>

      <SegmentacionWithGeoFilter segmentos={segmentos as any} canEdit={canEdit} />
      <DataSourceTable />
    </div>
  );
}
