import { auth } from "@/auth";
import { db } from "@/lib/db";
import { generateBriefing } from "@/lib/ai/briefing";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const candidato = await db.candidato.findFirst();
  const nombre = candidato?.nombre ?? "Candidato";

  try {
    const briefing = await generateBriefing(nombre);
    return NextResponse.json(briefing);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
