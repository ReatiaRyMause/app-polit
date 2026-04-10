import { auth } from "@/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function PATCH(req: NextRequest, ctx: RouteContext<"/api/zonas/[id]">) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await ctx.params;
  const body = await req.json();

  const zona = await db.zonaCenso.update({
    where: { id },
    data: {
      ...body,
      fecha: body.status === "CENSADA" ? new Date() : undefined,
    },
  });

  return NextResponse.json(zona);
}

export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/zonas/[id]">) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await ctx.params;
  await db.zonaCenso.delete({ where: { id } });

  return NextResponse.json({ ok: true });
}
