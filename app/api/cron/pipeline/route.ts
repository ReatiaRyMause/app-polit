import { db } from "@/lib/db";
import { runFullPipeline } from "@/lib/pipeline";
import { NextRequest, NextResponse } from "next/server";

// Este endpoint es llamado por un servicio externo de cron (cron-job.org, EasyCron, etc.)
// Se protege con un token secreto en el header Authorization
export async function GET(req: NextRequest) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");

  if (!token || token !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const startedAt = new Date();

  try {
    const results = await runFullPipeline();

    const totalSaved  = results.reduce((s, r) => s + r.saved, 0);
    const totalErrors = results.flatMap((r) => r.errors).filter(Boolean);

    // Registrar la ejecución en la DB
    await db.alerta.create({
      data: {
        nivel:    totalErrors.length > 0 ? "WARNING" : "INFO",
        titulo:   "Pipeline automático ejecutado",
        desc:     `${totalSaved} menciones guardadas en ${results.length} keywords. ${
          totalErrors.length > 0 ? `${totalErrors.length} errores.` : "Sin errores."
        }`,
        resuelta: true, // auto-resolver para no llenar el panel de alertas
      },
    });

    return NextResponse.json({
      ok:        true,
      startedAt: startedAt.toISOString(),
      duration:  Date.now() - startedAt.getTime(),
      totalSaved,
      results,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
