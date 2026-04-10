"use client";

import { useState } from "react";
import GeoFilter, { type GeoFilterValue } from "./GeoFilter";
import SocialAIAnalysis from "./SocialAIAnalysis";
import KeywordMonitor from "./KeywordMonitor";
import AlertPanel from "./AlertPanel";
import MencionFeedFiltered from "./MencionFeedFiltered";

// SocialMetrics es Server Component — se renderiza fuera de este Client Component
// y se pasa como children
interface Props {
  children?: React.ReactNode; // slot para SocialMetrics (Server Component)
}

export default function SocialWithGeoFilter({ children }: Props) {
  const [geo, setGeo] = useState<GeoFilterValue>({ estado: "", municipio: "" });

  return (
    <div className="space-y-6">
      <GeoFilter value={geo} onChange={setGeo} />

      {/* SocialMetrics viene como Server Component desde la página */}
      {children}

      <SocialAIAnalysis geo={geo} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <KeywordMonitor />
        <AlertPanel />
      </div>

      <MencionFeedFiltered geo={geo} />
    </div>
  );
}
