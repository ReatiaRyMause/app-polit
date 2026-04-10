"use client";

import { useState } from "react";
import GeoFilter, { type GeoFilterValue } from "./GeoFilter";
import SegmentGridReal from "./SegmentGridReal";
import GoldenRatioAI from "./GoldenRatioAI";
import SegmentacionChartsClient from "./SegmentacionChartsClient";

interface Props {
  segmentos: any[];
  canEdit:   boolean;
}

export default function SegmentacionWithGeoFilter({ segmentos, canEdit }: Props) {
  const [geo, setGeo] = useState<GeoFilterValue>({ estado: "", municipio: "" });

  // Filtrar segmentos por zona si hay filtro activo
  const segmentosFiltrados = geo.estado || geo.municipio
    ? segmentos.filter((s) => {
        const texto = `${s.nombre} ${s.preocupacion}`.toLowerCase();
        return (
          (!geo.estado    || texto.includes(geo.estado.toLowerCase()))    ||
          (!geo.municipio || texto.includes(geo.municipio.toLowerCase()))
        );
      })
    : segmentos;

  return (
    <div className="space-y-6">
      <GeoFilter value={geo} onChange={setGeo} />
      <SegmentacionChartsClient geo={geo} />
      <SegmentGridReal segmentos={segmentosFiltrados} canEdit={canEdit} />
      <GoldenRatioAI geo={geo} />
    </div>
  );
}
