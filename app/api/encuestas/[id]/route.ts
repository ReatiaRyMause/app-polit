import { auth } from "@/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(_req: NextRequest, ctx: RouteContext<"/api/encuestas/[id]">) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await ctx.params;
  const encuesta = await db.encuesta.findUnique({
    where: { id },
    include: {
      preguntas: { orderBy: { orden: "asc" } },
      creadoPor: { select: { name: true } },
      _count: { select: { respuestas: true } },
    },
  });

  if (!encuesta) return NextResponse.json({ error: "No encontrada" }, { status: 404 });
  return NextResponse.json(encuesta);
}

export async function PATCH(req: NextRequest, ctx: RouteContext<"/api/encuestas/[id]">) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await ctx.params;
  const body = await req.json();

  const encuesta = await db.encuesta.update({ where: { id }, data: body });
  return NextResponse.json(encuesta);
}

export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/encuestas/[id]">) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await ctx.params;
  await db.encuesta.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
