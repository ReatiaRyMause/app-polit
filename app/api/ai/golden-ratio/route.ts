import { auth } from "@/auth";
import { db } from "@/lib/db";
import { groq } from "@/lib/groq";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  // Datos macro: zonas censadas y segmentos
  const [zonas, segmentos, temasPorZona, keywords] = await Promise.all([
    db.zonaCenso.findMany({ select: { nombre: true, status: true, seccionElectoral: true } }),
    db.segmento.findMany({ orderBy: { prioridad: "asc" } }),
    db.mencion.groupBy({
      by: ["zona", "tema"],
      where: { fecha: { gte: since }, zona: { not: null }, tema: { not: null } },
      _count: { id: true },
      _avg: { sentimiento: true },
      orderBy: { _count: { id: "desc" } },
    }),
    db.keyword.findMany({ where: { activa: true }, orderBy: { urgencia: "desc" }, take: 5 }),
  ]);

  const contexto = `
Segmentos identificados:
${segmentos.map((s) => `- ${s.nombre} (${s.zona}, ${s.tamano} personas, sentimiento: ${s.sentimiento.toFixed(2)}, prioridad: ${s.prioridad})`).join("\n")}

Temas más mencionados por zona (últimos 7 días):
${temasPorZona.slice(0, 10).map((t) => `- Zona ${t.zona}: "${t.tema}" — ${t._count.id} menciones, sentimiento ${t._avg.sentimiento?.toFixed(2)}`).join("\n")}

Keywords más urgentes:
${keywords.map((k) => `- "${k.palabra}" urgencia ${k.urgencia}/10 (${k.zona})`).join("\n")}

Zonas censadas: ${zonas.filter((z) => z.status === "CENSADA").length} de ${zonas.length}
  `.trim();

  const completion = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      {
        role: "system",
        content: `Eres un estratega político experto en microsegmentación electoral mexicana.
Genera exactamente 4 estrategias de Golden Ratio (Macro + Micro = Estrategia).
Responde ÚNICAMENTE con un array JSON:
[{
  "macro": "<dato estructural observable>",
  "micro": "<comportamiento digital o de campo detectado>",
  "estrategia": "<acción concreta de campaña>",
  "segmento": "<nombre del segmento objetivo>",
  "urgencia": <1-10>
}]`,
      },
      { role: "user", content: contexto },
    ],
    temperature: 0.4,
    max_tokens: 600,
  });

  const raw = completion.choices[0]?.message?.content ?? "[]";
  try {
    const match = raw.match(/\[[\s\S]*\]/);
    const data = JSON.parse(match?.[0] ?? "[]");
    return NextResponse.json(data);
  } catch {
    return NextResponse.json([]);
  }
}
