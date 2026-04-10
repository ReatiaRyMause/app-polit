import { auth } from "@/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const encuestas = await db.encuesta.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      creadoPor: { select: { name: true } },
      _count: { select: { respuestas: true, preguntas: true } },
    },
  });

  return NextResponse.json(encuestas);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { titulo, tipo, zona, candidatoId, preguntas } = await req.json();
  if (!titulo || !tipo || !zona) {
    return NextResponse.json({ error: "titulo, tipo y zona son requeridos" }, { status: 400 });
  }

  const user = await db.user.findUnique({ where: { email: session.user?.email! } });
  if (!user) return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 });

  const encuesta = await db.encuesta.create({
    data: {
      titulo,
      tipo,
      zona,
      candidatoId: candidatoId ?? null,
      userId: user.id,
      preguntas: preguntas?.length
        ? {
            create: preguntas.map((p: any, i: number) => ({
              texto:   p.texto,
              tipo:    p.tipo,
              opciones: p.opciones ?? [],
              orden:   i,
            })),
          }
        : undefined,
    },
    include: { preguntas: true },
  });

  return NextResponse.json(encuesta, { status: 201 });
}
