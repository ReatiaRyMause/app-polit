import { auth } from "@/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(_req: NextRequest, ctx: RouteContext<"/api/encuestas/[id]/respuestas">) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await ctx.params;
  const respuestas = await db.respuesta.findMany({
    where: { encuestaId: id },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(respuestas);
}

export async function POST(req: NextRequest, ctx: RouteContext<"/api/encuestas/[id]/respuestas">) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await ctx.params;
  const { datos, zona, seccion } = await req.json();

  const respuesta = await db.respuesta.create({
    data: {
      encuestaId: id,
      datos,
      zona:    zona    ?? null,
      seccion: seccion ?? null,
    },
  });

  return NextResponse.json(respuesta, { status: 201 });
}
