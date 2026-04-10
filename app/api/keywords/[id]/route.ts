import { auth } from "@/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/keywords/[id]">) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await ctx.params;
  await db.keyword.update({ where: { id }, data: { activa: false } });

  return NextResponse.json({ ok: true });
}
