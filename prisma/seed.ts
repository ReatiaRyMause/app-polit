import { PrismaClient } from "../app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import * as dotenv from "dotenv";

dotenv.config();

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const db = new PrismaClient({ adapter });

async function main() {
  console.log("🌱 Seeding...");

  // Usuarios
  const adminPass = await bcrypt.hash("admin123", 10);
  const encPass = await bcrypt.hash("enc123", 10);

  await db.user.upsert({
    where: { email: "admin@demo.com" },
    update: {},
    create: { email: "admin@demo.com", name: "Admin Demo", password: adminPass, role: "ADMIN" },
  });

  await db.user.upsert({
    where: { email: "estratega@demo.com" },
    update: {},
    create: { email: "estratega@demo.com", name: "Estratega Demo", password: adminPass, role: "ESTRATEGA" },
  });

  await db.user.upsert({
    where: { email: "encuestador@demo.com" },
    update: {},
    create: { email: "encuestador@demo.com", name: "Encuestador Demo", password: encPass, role: "ENCUESTADOR" },
  });

  // Candidato demo
  await db.candidato.upsert({
    where: { id: "candidato-demo-01" },
    update: {},
    create: {
      id: "candidato-demo-01",
      nombre: "Candidato Demo",
      partido: "Partido Ejemplo",
      cargo: "Presidencia Municipal",
      trayectoria: "Ex regidor 2018-2021. Empresario local con 15 años de experiencia.",
      scoreAceptacionCiudadana: 62,
      scoreAceptacionPartido: 71,
      scorePreparacionCognitiva: 85,
      scoreCompetencias: 80,
      scorePsicologico: 74,
      scoreTrayectoria: 78,
    },
  });

  // Keywords
  const keywords = [
    { palabra: "falta de agua", zona: "RURAL" as const, urgencia: 9 },
    { palabra: "inseguridad", zona: "URBANA" as const, urgencia: 8 },
    { palabra: "transporte público", zona: "URBANA" as const, urgencia: 6 },
    { palabra: "empleo juvenil", zona: "MIXTA" as const, urgencia: 7 },
    { palabra: "precios fertilizantes", zona: "RURAL" as const, urgencia: 8 },
  ];

  for (const kw of keywords) {
    await db.keyword.upsert({
      where: { palabra: kw.palabra },
      update: {},
      create: kw,
    });
  }

  // Zonas de censo
  const zonas = [
    { nombre: "Sección 001 — Centro", lat: 20.588, lng: -100.389, status: "CENSADA" as const, encuestador: "María G.", notas: "Completada. 142 viviendas.", seccionElectoral: "001" },
    { nombre: "Sección 002 — Norte", lat: 20.612, lng: -100.371, status: "CENSADA" as const, encuestador: "Carlos R.", notas: "Completada. 98 viviendas.", seccionElectoral: "002" },
    { nombre: "Sección 003 — Sur", lat: 20.561, lng: -100.402, status: "PENDIENTE" as const, notas: "Programada para esta semana.", seccionElectoral: "003" },
    { nombre: "Sección 004 — Oriente", lat: 20.595, lng: -100.355, status: "ALERTA" as const, notas: "Acceso difícil. Requiere coordinación.", seccionElectoral: "004" },
    { nombre: "Ejido El Mezquite", lat: 20.578, lng: -100.421, status: "CENSADA" as const, encuestador: "Ana L.", notas: "Rural. 67 viviendas.", seccionElectoral: "005" },
    { nombre: "Rancho Los Pinos", lat: 20.630, lng: -100.410, status: "PENDIENTE" as const, notas: "Sin encuestador asignado.", seccionElectoral: "006" },
  ];

  for (const z of zonas) {
    const exists = await db.zonaCenso.findFirst({ where: { nombre: z.nombre } });
    if (!exists) {
      await db.zonaCenso.create({
        data: { ...z, fecha: z.status === "CENSADA" ? new Date() : null },
      });
    }
  }

  // Segmentos
  const segmentos = [
    { nombre: "Agricultor Rural", zona: "RURAL" as const, preocupacion: "Precios fertilizantes", sentimiento: -0.7, tamano: 3200, prioridad: "ALTA" as const },
    { nombre: "Joven Urbano", zona: "URBANA" as const, preocupacion: "Empleo y movilidad", sentimiento: -0.4, tamano: 8100, prioridad: "ALTA" as const },
    { nombre: "Ama de Casa", zona: "MIXTA" as const, preocupacion: "Seguridad y servicios", sentimiento: -0.5, tamano: 6400, prioridad: "ALTA" as const },
    { nombre: "Comerciante", zona: "URBANA" as const, preocupacion: "Economía local", sentimiento: -0.3, tamano: 2900, prioridad: "MEDIA" as const },
    { nombre: "Adulto Mayor", zona: "RURAL" as const, preocupacion: "Salud y pensiones", sentimiento: 0.1, tamano: 4100, prioridad: "MEDIA" as const },
  ];

  for (const s of segmentos) {
    const exists = await db.segmento.findFirst({ where: { nombre: s.nombre } });
    if (!exists) await db.segmento.create({ data: s });
  }

  // Alertas
  const alertas = [
    { nivel: "CRITICAL" as const, titulo: "Crisis: Escasez de agua", desc: "Pico +340% en menciones. Zona rural norte. Urgencia: 9/10" },
    { nivel: "WARNING" as const, titulo: "Tendencia negativa: transporte", desc: "Sentimiento cayó a -0.7 en últimas 2h. Zona urbana." },
    { nivel: "INFO" as const, titulo: "Nuevo líder de opinión identificado", desc: "@usuario_local — 4.2k interacciones reales. Zona rural sur." },
  ];

  for (const a of alertas) {
    const exists = await db.alerta.findFirst({ where: { titulo: a.titulo } });
    if (!exists) await db.alerta.create({ data: a });
  }

  console.log("✅ Seed completado");
}

main()
  .catch(console.error)
  .finally(() => db.$disconnect());
