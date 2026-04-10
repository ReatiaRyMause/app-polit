import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { runFullPipeline } from "@/lib/pipeline";

// Aumentar timeout para el pipeline (60 segundos)
export const maxDuration = 60;

export async function POST() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  try {
    const results = await runFullPipeline();
    return NextResponse.json({ ok: true, results });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
