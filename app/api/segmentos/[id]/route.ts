import { auth } from "@/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(req: NextRequest, ctx: RouteContext<"/api/segmentos/[id]">) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await ctx.params;
  const body = await req.json();
  const segmento = await db.segmento.update({ where: { id }, data: body });
  return NextResponse.json(segmento);
}

export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/segmentos/[id]">) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await ctx.params;
  await db.segmento.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
