# Top recomendaciones — Next.js y React (Viatro)

Revisión del proyecto frente a **next-best-practices**, **vercel-react-best-practices** y **react-server-components**. Lo que ya está bien y qué mejorar.

---

## Lo que ya está bien

- **Data fetching en paralelo**: Dashboard usa `Promise.all([getDashboardData, getEventsForUser])` (evita waterfalls).
- **Server Components por defecto**: Páginas `app/(app)/page.tsx`, `app/(app)/events/page.tsx`, `app/(app)/events/new/page.tsx` son async RSC; solo los shells y formularios son `'use client'`.
- **Server Actions con auth**: Todas las actions en `app/actions/events.ts` llaman a `auth()` y validan con Zod.
- **searchParams como Promise**: Dashboard usa `searchParams: Promise<{ eventId?: string }>` y `await searchParams` (Next 15+).
- **Metadata por ruta**: `app/(app)/events/page.tsx` y `events/new/page.tsx` exportan `metadata` estático.
- **Fuentes**: `next/font` (Plus Jakarta Sans, IBM Plex Mono) en root layout.
- **Imports directos**: No hay barrel files que fuercen bundles grandes; se importa de archivos concretos.
- **Clerk**: Uso de `proxy.ts` (middleware Next 16) con `clerkMiddleware` para rutas protegidas.

---

## Top 10 recomendaciones (prioridad)

### 1. Añadir manejo de errores y estados de carga (CRÍTICO)

**Qué falta:** No existen `error.tsx`, `not-found.tsx` ni `loading.tsx` en rutas.

**Por qué:** Sin ellos, un error en un Server Component o en data fetching muestra la pantalla genérica de error de Next.js; y no hay feedback de carga mientras se resuelven las promises.

**Recomendación:**

- Añadir `app/(app)/error.tsx`: boundary de error para el grupo `(app)` con mensaje amigable y botón para reintentar.
- Añadir `app/not-found.tsx` en raíz: página 404 con estilo Viatro y enlace a `/`.
- Opcional: `app/(app)/loading.tsx` (skeleton o spinner) para que el shell no parpadee mientras cargan datos.

**Referencia:** next-best-practices → Error Handling.

---

### 2. Envolver en Suspense los componentes que usan `useSearchParams` (ALTO)

**Dónde:** `EventSelector` usa `useSearchParams()`.

**Por qué:** En Next.js, los componentes que usan `useSearchParams` (o `usePathname` en algunos casos) pueden provocar client-side bailout; envolverlos en `<Suspense>` permite streaming y evita que toda la página espere al cliente.

**Recomendación:** En `DashboardShell`, envolver `<EventSelector ... />` en `<Suspense fallback={…}>` (por ejemplo un `<select>` deshabilitado o un skeleton del selector).

**Referencia:** next-best-practices → Suspense Boundaries; RSC.

---

### 3. Metadata dinámica donde aporte valor (MEDIO)

**Qué hay:** Metadata estática en `events` y `events/new`.

**Recomendación:** En rutas con datos del usuario (por ejemplo futuro detalle de evento o perfil), usar `generateMetadata({ params, searchParams })` para títulos/descripciones dinámicos. El root layout ya tiene metadata base; las rutas hijas la heredan y la pueden extender.

**Referencia:** next-best-practices → Metadata & OG Images.

---

### 4. Usar `next/image` cuando haya imágenes (MEDIO)

**Qué hay:** No se usa `<img>` ni `next/image` todavía (logo como SVG/componente).

**Recomendación:** Cuando se añadan imágenes (avatares, adjuntos, ilustraciones), usar siempre `next/image` con `sizes` adecuado y configuración de dominios si son remotos.

**Referencia:** next-best-practices → Image Optimization.

---

### 5. Evitar duplicar auth en layout y página (BAJO — ya bien resuelto)

**Qué hay:** El layout `(app)` hace `auth()` y `redirect("/sign-in")`; las páginas hijas que necesitan `userId` (dashboard, events) también llaman a `auth()` para tener el tipo correcto.

**Recomendación:** Mantener este patrón: layout protege la zona; las páginas que usan `userId` en data fetching siguen llamando a `auth()` para TypeScript y claridad. No hace falta “evitar duplicar” a costa de perder seguridad o tipado.

---

### 6. Minimizar props serializadas hacia el shell (BAJO)

**Qué hay:** `DashboardShell` recibe `summary`, `activeEvent`, `movements`, `events`, `activeEventId`. Los tipos son serializables (objetos planos, arrays, strings).

**Recomendación:** De cara al futuro, si la lista `events` crece mucho, valorar pasar solo `activeEventId` y que el shell reciba una lista más ligera (por ejemplo solo `id` y `name`) o cargar la lista en el cliente con SWR/React Query si se prioriza reducir el payload inicial. Por ahora está bien.

**Referencia:** vercel-react-best-practices → server-serialization.

---

### 7. Server Actions como única fuente de mutaciones (ya cumplido)

**Qué hay:** Crear/editar/eliminar evento se hace con Server Actions; no hay Route Handlers para esas mutaciones.

**Recomendación:** Mantener este enfoque para formularios y mutaciones desde el cliente. Reservar Route Handlers para APIs públicas o webhooks.

**Referencia:** next-best-practices → Data Patterns; Route Handlers.

---

### 8. Considerar `loading.tsx` por segmento (BAJO)

**Qué hay:** No hay `loading.tsx` en `(app)` ni en `events` o `events/new`.

**Recomendación:** Añadir al menos `app/(app)/loading.tsx` con un skeleton del shell (sidebar + área de contenido) para mejorar la sensación de carga sin bloquear el primer paint. Opcional: loadings más específicos por ruta.

**Referencia:** next-best-practices → Data Patterns (streaming); RSC.

---

### 9. Formularios con `useActionState` y estado serializable (ya cumplido)

**Qué hay:** CreateEventForm y EditEventSheet usan `useActionState(serverAction, initialState)` y las actions devuelven `{ success, fieldErrors?, formError?, eventId? }`.

**Recomendación:** Seguir así; no pasar funciones ni clases en el estado; mantener mensajes en español.

**Referencia:** server-actions skill; next-best-practices.

---

### 10. Cache y deduplicación en servidor (OPCIONAL)

**Qué hay:** Cada request ejecuta `getDashboardData` y `getEventsForUser` sin cache explícito.

**Recomendación:** Si en el futuro se nota carga repetida en la misma request, valorar `React.cache()` en las funciones de queries para deduplicar por request. No es prioritario para el MVP.

**Referencia:** vercel-react-best-practices → server-cache-react.

---

## Resumen prioritizado (estado de implementación)

| Prioridad | Acción                                                                                  | Estado                                                        |
| --------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| **1**     | Añadir `error.tsx` y `not-found.tsx` (y opcionalmente `loading.tsx`) en `(app)` y raíz. | ✅ Hecho                                                      |
| **2**     | Envolver `EventSelector` en `<Suspense>` donde se use.                                  | ✅ Hecho                                                      |
| **3**     | Usar `generateMetadata` en rutas con datos dinámicos cuando existan.                    | ✅ Hecho (events, events/new)                                 |
| **4**     | Usar `next/image` en cuanto se introduzcan imágenes.                                    | ✅ Regla en `.cursor/rules`                                   |
| **5**     | Mantener auth en layout + en páginas que necesiten `userId`.                            | ✅ Ya cumplido                                                |
| **6–10**  | Optimizaciones: loading, `React.cache` en queries.                                      | ✅ loading.tsx + cache en getDashboardData y getEventsForUser |

---

---

## React Doctor

En el proyecto se usa **react-doctor** para revisar buenas prácticas y salud del código:

```bash
npx -y react-doctor@latest . --verbose
```

### Diagnósticos corregidos

- **cities-field.tsx:** `key={city}` en chips de ciudades (cada ciudad es única al prevenir duplicados en `addCity`).

### Falsos positivos (no aplicar)

| Diagnóstico                                               | Motivo                                                                                                                                                                                   |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Client-side redirect en useEffect** (create-event-form) | Necesario: la Server Action devuelve state (`success`, `eventId`); no puede redirect y devolver state a la vez. El patrón `useActionState` + redirect en cliente tras éxito es correcto. |
| **Array index en key** (loading.tsx)                      | Skeleton estático `[1,2,3,4].map((i) => ...)`; los items no se reordenan ni filtran; `key={loading-card-${i}}` es estable.                                                               |
| **Label sin htmlFor**                                     | El componente `Label` es primitivo; el `htmlFor` lo pasa el consumidor (ej. `Label htmlFor="name"`).                                                                                     |
| **Unused file: prisma.config.ts, prisma/generated/**      | Archivos de configuración y código generado; no eliminar.                                                                                                                                |
| **Unused file: components/ui/card.tsx, date-field.tsx**   | Componentes shadcn reservados para uso futuro; no eliminar.                                                                                                                              |
| **Unused export: getEventById**                           | Reservado para rutas de edición por id; mantener.                                                                                                                                        |
| **Unused type: User**                                     | Tipo generado por Prisma; no modificar.                                                                                                                                                  |

### Estado actual

- Puntuación: 96/100 (Great).
- Tras correcciones: solo se aplican fixes de diagnósticos válidos; se evita actuar sobre falsos positivos.

_Revisión alineada a next-best-practices, vercel-react-best-practices, react-server-components y react-doctor. Proyecto Viatro — App Router, Prisma, Clerk._
