import { auth } from "@/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(_req: NextRequest, ctx: RouteContext<"/api/encuestas/[id]/export">) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await ctx.params;

  const encuesta = await db.encuesta.findUnique({
    where: { id },
    include: {
      preguntas: { orderBy: { orden: "asc" } },
      respuestas: { orderBy: { createdAt: "asc" } },
    },
  });

  if (!encuesta) return NextResponse.json({ error: "No encontrada" }, { status: 404 });

  // Construir CSV
  const headers = ["#", "Fecha", "Zona", "Sección", ...encuesta.preguntas.map((p) => p.texto)];
  const rows = encuesta.respuestas.map((r, i) => {
    const datos = r.datos as Record<string, any>;
    return [
      i + 1,
      new Date(r.createdAt).toLocaleDateString("es-MX"),
      r.zona ?? "",
      r.seccion ?? "",
      ...encuesta.preguntas.map((p) => datos[p.id] ?? ""),
    ];
  });

  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(","))
    .join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="encuesta-${id}.csv"`,
    },
  });
}
