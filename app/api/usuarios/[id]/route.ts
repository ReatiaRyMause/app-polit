import { auth } from "@/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function PATCH(req: NextRequest, ctx: RouteContext<"/api/usuarios/[id]">) {
  const session = await auth();
  const me = session?.user as any;
  if (!session || me?.role !== "ADMIN") {
    return NextResponse.json({ error: "Sin permisos" }, { status: 403 });
  }

  const { id } = await ctx.params;
  const { name, role, password } = await req.json();

  const data: any = {};
  if (name)     data.name = name;
  if (role)     data.role = role;
  if (password) data.password = await bcrypt.hash(password, 10);

  const updated = await db.user.update({
    where: { id },
    data,
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });

  return NextResponse.json(updated);
}

export async function DELETE(_req: NextRequest, ctx: RouteContext<"/api/usuarios/[id]">) {
  const session = await auth();
  const me = session?.user as any;
  if (!session || me?.role !== "ADMIN") {
    return NextResponse.json({ error: "Sin permisos" }, { status: 403 });
  }

  const { id } = await ctx.params;

  // No permitir que el admin se elimine a sí mismo
  const meUser = await db.user.findUnique({ where: { email: session.user?.email! } });
  if (meUser?.id === id) {
    return NextResponse.json({ error: "No puedes eliminar tu propia cuenta" }, { status: 400 });
  }

  await db.user.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
