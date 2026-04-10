"use client";

import { useState } from "react";
import { MapPin, X } from "lucide-react";

export interface GeoFilterValue {
  estado:    string;
  municipio: string;
}

interface Props {
  value:    GeoFilterValue;
  onChange: (v: GeoFilterValue) => void;
}

// Lista de estados de México
const ESTADOS_MX = [
  "Aguascalientes","Baja California","Baja California Sur","Campeche","Chiapas",
  "Chihuahua","Ciudad de México","Coahuila","Colima","Durango","Guanajuato",
  "Guerrero","Hidalgo","Jalisco","México","Michoacán","Morelos","Nayarit",
  "Nuevo León","Oaxaca","Puebla","Querétaro","Quintana Roo","San Luis Potosí",
  "Sinaloa","Sonora","Tabasco","Tamaulipas","Tlaxcala","Veracruz","Yucatán","Zacatecas",
];

export default function GeoFilter({ value, onChange }: Props) {
  const hasFilter = value.estado || value.municipio || value.ciudad;

  function clear() {
    onChange({ estado: "", municipio: "" });
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <MapPin size={14} className="text-indigo-500" />
          <span className="text-xs font-semibold text-gray-700">Filtro geográfico</span>
        </div>
        {hasFilter && (
          <button onClick={clear}
            className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-500 transition-colors">
            <X size={12} /> Limpiar
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Estado */}
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Estado</label>
          <select
            value={value.estado}
            onChange={(e) => onChange({ ...value, estado: e.target.value, municipio: "" })}
            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 focus:outline-none focus:border-indigo-400"
          >
            <option value="">Todos los estados</option>
            {ESTADOS_MX.map((e) => <option key={e} value={e}>{e}</option>)}
          </select>
        </div>

        {/* Municipio */}
        <div>
          <label className="text-xs text-gray-500 mb-1 block">Municipio</label>
          <input
            value={value.municipio}
            onChange={(e) => onChange({ ...value, municipio: e.target.value })}
            placeholder="Ej. Querétaro"
            className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-indigo-400"
          />
        </div>
      </div>

      {hasFilter && (
        <div className="flex items-center gap-2 mt-3 flex-wrap">
          <span className="text-xs text-gray-400">Filtrando por:</span>
          {value.estado    && <span className="text-xs bg-indigo-50 text-indigo-600 border border-indigo-200 px-2 py-0.5 rounded-full">{value.estado}</span>}
          {value.municipio && <span className="text-xs bg-indigo-50 text-indigo-600 border border-indigo-200 px-2 py-0.5 rounded-full">{value.municipio}</span>}
        </div>
      )}
    </div>
  );
}
