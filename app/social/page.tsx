import PipelineControl from "@/components/PipelineControl";
import SocialMetrics from "@/components/SocialMetrics";
import SocialWithGeoFilter from "@/components/SocialWithGeoFilter";

export default function SocialPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Social Listening</h1>
        <p className="text-gray-500 text-sm mt-1">Escucha activa del ecosistema digital</p>
      </div>

      <PipelineControl />

      {/* SocialWithGeoFilter es Client (maneja el filtro geo)
          SocialMetrics es Server Component — se pasa como children para no romper el boundary */}
      <SocialWithGeoFilter>
        <SocialMetrics />
      </SocialWithGeoFilter>
    </div>
  );
}
