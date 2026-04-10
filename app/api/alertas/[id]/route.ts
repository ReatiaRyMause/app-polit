import { auth } from "@/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(_req: NextRequest, ctx: RouteContext<"/api/alertas/[id]">) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await ctx.params;
  const alerta = await db.alerta.update({ where: { id }, data: { resuelta: true } });
  return NextResponse.json(alerta);
}
