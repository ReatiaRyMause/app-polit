import { auth } from "@/auth";
import { db } from "@/lib/db";
import { CampoPDF } from "@/lib/pdf/CampoPDF";
import { renderToBuffer } from "@react-pdf/renderer";
import { NextResponse } from "next/server";
import React from "react";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const zonas = await db.zonaCenso.findMany({ orderBy: { status: "asc" } });

  const data = {
    fecha:     new Date().toLocaleDateString("es-MX", { dateStyle: "long" }),
    municipio: zonas[0]?.municipio ?? undefined,
    zonas:     zonas.map((z) => ({
      nombre:           z.nombre,
      status:           z.status,
      encuestador:      z.encuestador,
      seccionElectoral: z.seccionElectoral,
      notas:            z.notas,
      fecha:            z.fecha?.toISOString() ?? null,
    })),
  };

  const buffer = await renderToBuffer(React.createElement(CampoPDF, { data }));

  return new NextResponse(buffer, {
    headers: {
      "Content-Type":        "application/pdf",
      "Content-Disposition": `attachment; filename="cobertura-campo-${Date.now()}.pdf"`,
    },
  });
}
