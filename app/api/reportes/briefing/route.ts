import { auth } from "@/auth";
import { db } from "@/lib/db";
import { generateBriefing } from "@/lib/ai/briefing";
import { BriefingPDF } from "@/lib/pdf/BriefingPDF";
import { renderToBuffer } from "@react-pdf/renderer";
import { NextResponse } from "next/server";
import React from "react";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const [candidato, sentData, totalMenciones, keywords] = await Promise.all([
    db.candidato.findFirst(),
    db.mencion.aggregate({ where: { fecha: { gte: since24h } }, _avg: { sentimiento: true } }),
    db.mencion.count({ where: { fecha: { gte: since24h } } }),
    db.keyword.findMany({ where: { activa: true }, orderBy: { urgencia: "desc" }, take: 6 }),
  ]);

  const sentPromedio = sentData._avg.sentimiento ?? 0;
  const legitimidad  = Math.round(((sentPromedio + 1) / 2) * 100);
  const nombre       = candidato?.nombre ?? "Candidato";

  const briefing = await generateBriefing(nombre);

  const data = {
    candidato:      nombre,
    partido:        candidato?.partido ?? undefined,
    fecha:          new Date().toLocaleDateString("es-MX", { dateStyle: "long" }),
    legitimidad,
    sentimiento:    sentPromedio,
    totalMenciones,
    keywords:       keywords.map((k) => ({ palabra: k.palabra, urgencia: k.urgencia })),
    ...briefing,
  };

  const buffer = await renderToBuffer(React.createElement(BriefingPDF, { data }) as any);

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type":        "application/pdf",
      "Content-Disposition": `attachment; filename="briefing-${Date.now()}.pdf"`,
    },
  });
}
