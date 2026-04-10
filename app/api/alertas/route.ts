import { auth } from "@/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const alertas = await db.alerta.findMany({
    where: { resuelta: false },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return NextResponse.json(alertas);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await req.json();
  const alerta = await db.alerta.create({ data: body });
  return NextResponse.json(alerta, { status: 201 });
}
