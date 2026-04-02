# Viatro — Gestión financiera de eventos

**Stack:** Next.js 16 + React 19 + TypeScript 5 + Prisma 7 + PostgreSQL + Clerk + Tailwind v4 + shadcn/ui (New York)
**PM:** pnpm | **Deploy:** Vercel | **Storage:** Cloudflare R2
**Idioma:** Español (UI, errores, labels) | **Moneda:** COP

## Regla de oro: lazy loading de contexto

NO leas archivos preemptivamente. Usa las referencias `@` siguientes solo cuando la tarea lo requiera.

## Arquitectura (feature/domain-first)

```
app/              → Routing thin (layouts, metadata, wiring)
features/         → Lógica de dominio (queries, schemas, types, services)
components/ui/    → Primitivas shadcn genéricas
components/viatro/ → Componentes de dominio
lib/              → Utilidades transversales (db, format, utils, r2)
prisma/           → Schema, migraciones, cliente generado
```

## Convenciones críticas

- **Server Components por defecto.** `'use client'` solo para estado React, efectos, handlers, browser APIs
- **Data fetching:** `features/<domain>/queries.ts` — funciones con `cache()` de React
- **Mutaciones:** Server Actions en `app/actions/<domain>.ts` con `'use server'`
- **Validación:** Zod schemas en `features/<domain>/schema.ts`, nunca inline
- **Componentes:** Sin llamadas directas a Prisma ni Clerk — solo presentación
- **Auth:** `auth()` de `@clerk/nextjs/server` en Server Components/Actions
- **Path alias:** `@/*` → `./*`
- **Formato:** Prettier 80 cols, double quotes, semicolons, trailingComma es5

## Shape estándar de Server Actions

```ts
{ success: boolean; fieldErrors?: Record<string,string[]>; formError?: string; submittedValues?: Record<string,string> }
```

Siempre: auth check → Zod safeParse → business logic → Prisma mutation → revalidatePath

## Referencias de archivos (leer bajo demanda)

| Cuando trabajes en...                              | Lee primero                                            |
| -------------------------------------------------- | ------------------------------------------------------ |
| Arquitectura y patrones generales                  | `.cursor/rules/viatro-architecture-and-practices.mdc`  |
| Reglas de negocio (eventos, movimientos, viáticos) | `.cursor/rules/viatro-domain-events-and-movements.mdc` |
| Formularios y Server Actions                       | `.cursor/rules/viatro-forms-and-server-actions.mdc`    |
| Testing y calidad                                  | `.cursor/rules/viatro-testing-and-quality.mdc`         |
| Schema de base de datos                            | `prisma/schema.prisma`                                 |
| PRD completo                                       | `docs/VIATRO_PRD_MVP.md`                               |
| Brand book / diseño                                | `docs/VIATRO_Brand_Book.md`                            |

## Modelo de dominio (resumen)

- **User** (Clerk ID) → tiene muchos **Event** y **BillingProfile**
- **Event** → tiene muchos **Movement**. Campos: name, cities[], startDate, endDate, viaticBudget (Decimal), status (PLANNING/IN_PROGRESS/FINISHED)
- **Movement** → type (GASTO/INGRESO), category (enum), amount (Decimal), city, event, billingProfile?
- **BillingProfile** → label, razonSocial, nit, billingEmail

## Reglas financieras clave

- Viáticos consumidos = suma movements tipo GASTO (no existe tipo VIATICO en el schema actual)
- Saldo viáticos = viaticBudget − consumidos
- Balance = ingresos − gastos
- Ciudad del movement debe pertenecer a cities del event
- Montos son valores finales sin desglose de impuestos

## Comandos del proyecto

```bash
pnpm dev              # Dev server (portless)
pnpm build            # Production build
pnpm lint             # ESLint
pnpm format           # Prettier write
pnpm format:check     # Prettier check
pnpm prisma:generate  # Generate Prisma client
pnpm prisma:migrate   # Migrate dev
```

## Skills relevantes para este proyecto

- `next-best-practices` / `vercel-react-best-practices` — React/Next.js performance
- `next-cache-components` — Next.js 16 caching (use cache, cacheTag, PPR)
- `server-actions` — Server Actions patterns
- `prisma-expert` / `prisma-orm-v7-skills` — Prisma 7 (ESM, driver adapters)
- `clerk-nextjs-patterns` — Clerk + Next.js avanzado
- `shadcn` — Componentes shadcn/ui
- `tailwind-v4-shadcn` — Tailwind v4 + CSS variables
- `zod` — Validación de schemas
- `typescript-advanced-types` — Type safety
