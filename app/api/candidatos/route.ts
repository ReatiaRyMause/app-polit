import { auth } from "@/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const candidatos = await db.candidato.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(candidatos);
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const body = await req.json();
  const candidato = await db.candidato.create({ data: body });
  return NextResponse.json(candidato, { status: 201 });
}
