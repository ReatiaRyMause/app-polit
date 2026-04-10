import cron from "node-cron";
import { runFullPipeline } from "@/lib/pipeline";
import { db } from "@/lib/db";

let started = false;

export function startCron() {
  if (started) return;
  started = true;

  // Cada hora en punto: "0 * * * *"
  // Para pruebas cada 5 minutos: "*/5 * * * *"
  const schedule = process.env.CRON_SCHEDULE ?? "0 * * * *";

  cron.schedule(schedule, async () => {
    console.log(`[cron] Iniciando pipeline — ${new Date().toLocaleString("es-MX")}`);
    try {
      const results   = await runFullPipeline();
      const saved     = results.reduce((s, r) => s + r.saved, 0);
      const errors    = results.flatMap((r) => r.errors).filter(Boolean);

      await db.alerta.create({
        data: {
          nivel:    errors.length > 0 ? "WARNING" : "INFO",
          titulo:   "Pipeline automático ejecutado",
          desc:     `${saved} menciones guardadas en ${results.length} keywords.${errors.length > 0 ? ` ${errors.length} errores.` : ""}`,
          resuelta: true,
        },
      });

      console.log(`[cron] Pipeline completado — ${saved} menciones guardadas`);
    } catch (err) {
      console.error("[cron] Error en pipeline:", err);
    }
  });

  console.log(`[cron] Scheduler iniciado — schedule: "${schedule}"`);
}
