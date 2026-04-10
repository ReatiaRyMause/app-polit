import { auth } from "@/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const keywords = await db.keyword.findMany({
    where: { activa: true },
    orderBy: { urgencia: "desc" },
  });

  return NextResponse.json(keywords);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { palabra, zona, urgencia } = await req.json();
  if (!palabra) return NextResponse.json({ error: "palabra es requerida" }, { status: 400 });

  const keyword = await db.keyword.upsert({
    where: { palabra },
    update: { activa: true, zona, urgencia },
    create: { palabra, zona: zona ?? "MIXTA", urgencia: urgencia ?? 5 },
  });

  return NextResponse.json(keyword, { status: 201 });
}
