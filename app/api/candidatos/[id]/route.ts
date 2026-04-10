import { auth } from "@/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(_req: NextRequest, ctx: RouteContext<"/api/candidatos/[id]">) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await ctx.params;
  const candidato = await db.candidato.findUnique({ where: { id } });
  if (!candidato) return NextResponse.json({ error: "No encontrado" }, { status: 404 });
  return NextResponse.json(candidato);
}

export async function PATCH(req: NextRequest, ctx: RouteContext<"/api/candidatos/[id]">) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const user = session.user as any;
  if (!["ADMIN", "ESTRATEGA"].includes(user?.role)) {
    return NextResponse.json({ error: "Sin permisos" }, { status: 403 });
  }

  const { id } = await ctx.params;
  const body = await req.json();
  const candidato = await db.candidato.update({ where: { id }, data: body });
  return NextResponse.json(candidato);
}

export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/candidatos/[id]">) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const user = session.user as any;
  if (user?.role !== "ADMIN") return NextResponse.json({ error: "Sin permisos" }, { status: 403 });

  const { id } = await ctx.params;
  await db.candidato.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
