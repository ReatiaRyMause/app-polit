import { auth } from "@/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const segmentos = await db.segmento.findMany({ orderBy: { prioridad: "asc" } });
  return NextResponse.json(segmentos);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await req.json();
  const segmento = await db.segmento.create({ data: body });
  return NextResponse.json(segmento, { status: 201 });
}
