import { auth } from "@/auth";
import { db } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const { searchParams } = req.nextUrl;
  const keywordId = searchParams.get("keywordId");
  const fuente    = searchParams.get("fuente");
  const zona      = searchParams.get("zona");
  const estado    = searchParams.get("estado");
  const municipio = searchParams.get("municipio");
  const limit     = parseInt(searchParams.get("limit") ?? "50");

  const menciones = await db.mencion.findMany({
    where: {
      ...(keywordId && { keywordId }),
      ...(fuente    && { fuente: fuente as any }),
      ...(zona      && { zona: zona as any }),
      // Filtro geográfico por texto en el contenido
      ...(estado    && { texto: { contains: estado,    mode: "insensitive" } }),
      ...(municipio && { texto: { contains: municipio, mode: "insensitive" } }),
    },
    orderBy: { fecha: "desc" },
    take: limit,
    include: { keyword: { select: { palabra: true } } },
  });

  return NextResponse.json(menciones);
}
