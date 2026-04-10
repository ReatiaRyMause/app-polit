import { auth } from "@/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(_req: NextRequest, ctx: RouteContext<"/api/crm/ciudadanos/[id]">) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await ctx.params;
  const ciudadano = await db.ciudadano.findUnique({
    where: { id },
    include: {
      segmento:      true,
      registradoPor: { select: { name: true } },
      interacciones: { orderBy: { fecha: "desc" } },
    },
  });

  if (!ciudadano) return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  return NextResponse.json(ciudadano);
}

export async function PATCH(req: NextRequest, ctx: RouteContext<"/api/crm/ciudadanos/[id]">) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await ctx.params;
  const body = await req.json();
  const ciudadano = await db.ciudadano.update({ where: { id }, data: body });
  return NextResponse.json(ciudadano);
}

export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/crm/ciudadanos/[id]">) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await ctx.params;
  await db.ciudadano.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
