import { auth } from "@/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { name, passwordActual, passwordNueva } = await req.json();

  const user = await db.user.findUnique({ where: { email: session.user?.email! } });
  if (!user) return NextResponse.json({ error: "Usuario no encontrado" }, { status: 404 });

  const data: any = {};

  if (name?.trim()) data.name = name.trim();

  if (passwordNueva) {
    if (!passwordActual) {
      return NextResponse.json({ error: "Debes ingresar tu contraseña actual" }, { status: 400 });
    }
    const valid = await bcrypt.compare(passwordActual, user.password);
    if (!valid) {
      return NextResponse.json({ error: "Contraseña actual incorrecta" }, { status: 400 });
    }
    data.password = await bcrypt.hash(passwordNueva, 10);
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Sin cambios" }, { status: 400 });
  }

  const updated = await db.user.update({
    where: { id: user.id },
    data,
    select: { id: true, name: true, email: true, role: true },
  });

  return NextResponse.json(updated);
}
