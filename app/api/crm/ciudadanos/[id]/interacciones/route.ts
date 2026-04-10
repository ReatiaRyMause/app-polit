import { auth } from "@/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest, ctx: RouteContext<"/api/crm/ciudadanos/[id]/interacciones">) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await ctx.params;
  const { tipo, notas, resultado } = await req.json();

  const interaccion = await db.interaccion.create({
    data: {
      ciudadanoId:   id,
      tipo,
      notas,
      resultado,
      registradoPor: session.user?.name ?? undefined,
    },
  });

  return NextResponse.json(interaccion, { status: 201 });
}
