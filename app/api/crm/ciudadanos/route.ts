import { auth } from "@/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { searchParams } = req.nextUrl;
  const zona      = searchParams.get("zona");
  const segmento  = searchParams.get("segmento");
  const busqueda  = searchParams.get("q");

  const ciudadanos = await db.ciudadano.findMany({
    where: {
      ...(zona      && { zona: zona as any }),
      ...(segmento  && { segmentoId: segmento }),
      ...(busqueda  && {
        OR: [
          { nombre:           { contains: busqueda, mode: "insensitive" } },
          { seccionElectoral: { contains: busqueda, mode: "insensitive" } },
          { municipio:        { contains: busqueda, mode: "insensitive" } },
        ],
      }),
    },
    orderBy: { createdAt: "desc" },
    include: {
      segmento:      { select: { nombre: true } },
      registradoPor: { select: { name: true } },
      _count:        { select: { interacciones: true } },
    },
    take: 100,
  });

  return NextResponse.json(ciudadanos);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await req.json();
  const user = await db.user.findUnique({ where: { email: session.user?.email! } });
  if (!user) return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 });

  const ciudadano = await db.ciudadano.create({
    data: { ...body, userId: user.id },
    include: { segmento: { select: { nombre: true } }, _count: { select: { interacciones: true } } },
  });

  return NextResponse.json(ciudadano, { status: 201 });
}
