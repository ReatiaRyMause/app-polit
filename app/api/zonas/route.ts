import { auth } from "@/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const zonas = await db.zonaCenso.findMany({
    orderBy: { createdAt: "desc" },
    include: { asignadoA: { select: { name: true, email: true } } },
  });

  return NextResponse.json(zonas);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await req.json();
  const { nombre, lat, lng, status, encuestador, notas, seccionElectoral, municipio, estado } = body;

  if (!nombre || lat == null || lng == null) {
    return NextResponse.json({ error: "nombre, lat y lng son requeridos" }, { status: 400 });
  }

  const zona = await db.zonaCenso.create({
    data: {
      nombre,
      lat: parseFloat(lat),
      lng: parseFloat(lng),
      status: status ?? "PENDIENTE",
      encuestador,
      notas,
      seccionElectoral,
      municipio,
      estado,
      fecha: status === "CENSADA" ? new Date() : null,
    },
  });

  return NextResponse.json(zona, { status: 201 });
}
