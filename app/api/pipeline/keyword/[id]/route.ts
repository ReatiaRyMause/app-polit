import { auth } from "@/auth";
import { db } from "@/lib/db";
import { runPipelineForKeyword } from "@/lib/pipeline";
import { NextRequest, NextResponse } from "next/server";

export async function POST(_req: NextRequest, ctx: RouteContext<"/api/pipeline/keyword/[id]">) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { id } = await ctx.params;
  const keyword = await db.keyword.findUnique({ where: { id } });
  if (!keyword) return NextResponse.json({ error: "Keyword no encontrada" }, { status: 404 });

  const result = await runPipelineForKeyword(keyword.id, keyword.palabra);
  return NextResponse.json(result);
}
