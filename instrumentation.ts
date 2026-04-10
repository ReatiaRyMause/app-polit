export async function register() {
  // Solo corre en el servidor Node.js, no en Edge runtime ni en el cliente
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { startCron } = await import("@/lib/cron");
    startCron();
  }
}
