# Inteligencia Política Integral

Plataforma de análisis político que combina social listening, opinión pública, segmentación y machine learning para transformar datos en estrategias de campaña.

## Stack

- **Next.js 16** · **TypeScript** · **Tailwind CSS v4**
- **PostgreSQL** + **Prisma v7**
- **Groq (Llama 3)** para análisis de IA
- **NextAuth v5** para autenticación

## Requisitos

- Node.js 18+
- PostgreSQL 14+

## Instalación

```bash
npm install
```

Copia `.env` y configura las variables:

```env
DATABASE_URL="postgresql://usuario:password@localhost:5432/politica_integral"
AUTH_SECRET="secreto-aleatorio-32-chars"
GROQ_API_KEY=""
SERPAPI_KEY=""
YOUTUBE_API_KEY=""
TWITTER_BEARER_TOKEN=""
CRON_SCHEDULE="0 * * * *"
```

```bash
npx prisma migrate dev
npm run db:seed
npm run dev
```

Accede en `http://localhost:3000` con `admin@demo.com` / `admin123`.

## Módulos

| Módulo | Descripción |
|--------|-------------|
| Dashboard | KPIs, briefing IA, Ventana de Overton |
| Opinión Pública | Perfil de candidato, termómetro de legitimidad |
| Social Listening | Pipeline de ingesta, análisis IA, alertas |
| Tendencias | Google Trends, jerarquía de tendencias |
| Segmentación | Golden Ratio IA, micro/macro segmentación |
| Mapa de Campo | Zonas censadas, GeoJSON |
| Encuestas | Creación, importación Excel, dashboards |
| Análisis de Publicaciones | Análisis IA de posts con visión |
| CRM Político | Ciudadanos, perfiles psicográficos |
| Reportes PDF | Briefing, campo, encuestas |

## Roles

`ADMIN` · `ESTRATEGA` · `ANALISTA` · `ENCUESTADOR`
