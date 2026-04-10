import { auth } from "@/auth";
import { fetchGoogleTrends } from "@/lib/collectors/serp";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const keyword = req.nextUrl.searchParams.get("q") ?? "elecciones";
  const geo     = req.nextUrl.searchParams.get("geo") ?? "MX";

  try {
    const data = await fetchGoogleTrends(keyword, geo);
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
