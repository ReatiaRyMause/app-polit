import { auth } from "@/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { searchParams } = req.nextUrl;
  const estado    = searchParams.get("estado");
  const municipio = searchParams.get("municipio");
  const ciudad    = searchParams.get("ciudad");

  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  // Filtro de texto para geo
  const geoFilter = estado || municipio || ciudad
    ? {
        OR: [
          ...(estado    ? [{ texto: { contains: estado,    mode: "insensitive" as const } }] : []),
          ...(municipio ? [{ texto: { contains: municipio, mode: "insensitive" as const } }] : []),
          ...(ciudad    ? [{ texto: { contains: ciudad,    mode: "insensitive" as const } }] : []),
        ],
      }
    : {};

  const baseWhere = { fecha: { gte: since }, ...geoFilter };

  const [temasPorZona, emocionesData, topKeywords] = await Promise.all([
    db.mencion.groupBy({
      by: ["zona", "tema"],
      where: { ...baseWhere, zona: { not: null }, tema: { not: null } },
      _count: { id: true },
      _avg:   { sentimiento: true },
      orderBy: { _count: { id: "desc" } },
    }),
    db.mencion.groupBy({
      by: ["zona", "emocion"],
      where: { ...baseWhere, zona: { not: null }, emocion: { not: null } },
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
    }),
    db.keyword.findMany({
      where: { activa: true },
      orderBy: { urgencia: "desc" },
      take: 8,
    }),
  ]);

  return NextResponse.json({ temasPorZona, emocionesData, topKeywords });
}
