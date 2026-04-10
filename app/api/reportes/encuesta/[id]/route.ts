import { auth } from "@/auth";
import { db } from "@/lib/db";
import { EncuestaPDF } from "@/lib/pdf/EncuestaPDF";
import { renderToBuffer } from "@react-pdf/renderer";
import { NextRequest, NextResponse } from "next/server";
import React from "react";

export async function GET(_req: NextRequest, ctx: RouteContext<"/api/reportes/encuesta/[id]">) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await ctx.params;

  const encuesta = await db.encuesta.findUnique({
    where: { id },
    include: { preguntas: { orderBy: { orden: "asc" } }, respuestas: true },
  });

  if (!encuesta) return NextResponse.json({ error: "No encontrada" }, { status: 404 });

  const porZona = {
    URBANA: encuesta.respuestas.filter((r) => r.zona === "URBANA").length,
    RURAL:  encuesta.respuestas.filter((r) => r.zona === "RURAL").length,
    MIXTA:  encuesta.respuestas.filter((r) => r.zona === "MIXTA").length,
  };

  const data = {
    titulo:          encuesta.titulo,
    tipo:            encuesta.tipo,
    zona:            encuesta.zona,
    fecha:           new Date().toLocaleDateString("es-MX", { dateStyle: "long" }),
    totalRespuestas: encuesta.respuestas.length,
    porZona,
    preguntas: encuesta.preguntas.map((p) => ({
      texto:     p.texto,
      tipo:      p.tipo,
      opciones:  p.opciones,
      respuestas: encuesta.respuestas.map((r) => (r.datos as any)?.[p.id]).filter((v) => v != null),
    })),
  };

  const buffer = await renderToBuffer(React.createElement(EncuestaPDF, { data }));

  return new NextResponse(buffer, {
    headers: {
      "Content-Type":        "application/pdf",
      "Content-Disposition": `attachment; filename="encuesta-${id}.pdf"`,
    },
  });
}
