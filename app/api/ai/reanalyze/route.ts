import { auth } from "@/auth";
import { db } from "@/lib/db";
import { analyzeText } from "@/lib/ai/analyzer";
import { NextResponse } from "next/server";

// Re-analiza menciones que no tienen análisis de IA aún
export async function POST() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const pendientes = await db.mencion.findMany({
    where: { analizadoConIA: false },
    take: 50, // procesar de a 50 para no agotar cuota
  });

  if (pendientes.length === 0) {
    return NextResponse.json({ ok: true, procesadas: 0, mensaje: "Todo ya está analizado" });
  }

  let procesadas = 0;
  for (const mencion of pendientes) {
    try {
      const analysis = await analyzeText(mencion.texto);
      await db.mencion.update({
        where: { id: mencion.id },
        data: {
          sentimiento:    analysis.sentimiento,
          zona:           (analysis.zona && analysis.zona !== "null") ? analysis.zona : undefined,
          emocion:        analysis.emocion,
          tema:           analysis.tema,
          resumen:        analysis.resumen,
          esAstroturfing: analysis.esAstroturfing,
          analizadoConIA: true,
        },
      });
      procesadas++;
    } catch {
      // continuar con la siguiente si falla una
    }
  }

  return NextResponse.json({ ok: true, procesadas, pendientes: pendientes.length });
}
