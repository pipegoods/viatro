# Configuración de producción: `viatro.pipegoods.dev`

Dominio de producción de Viatro. Incluye DNS de Clerk, Vercel y variables de entorno.

**Última comprobación DNS:** 2026-05-19 (consulta pública `dig`)

---

## 1. ¿Quién administra el DNS?

| Dominio | Nameservers | Dónde editar registros |
|---------|-------------|------------------------|
| `pipegoods.dev` | `ns*.name.com` (Name.com) | Name.com |
| `viatro.pipegoods.dev` | CNAME → Vercel (app) | **Name.com** → DNS de `pipegoods.dev` |

La app (`viatro`) apunta a Vercel con un CNAME. Los **5 CNAME de Clerk** se crean en **Name.com**, zona `pipegoods.dev`, con host `*.viatro` (ver §3).

**Acceso del agente:** no hay acceso a Vercel/Name.com desde este entorno. Para que un agente edite DNS vía API haría falta un token de Vercel con permiso sobre el equipo/proyecto y el dominio.

---

## 2. Estado actual de los registros Clerk (DNS público)

Comprobación con `dig` contra los 5 CNAME requeridos:

| Registro | Estado |
|----------|--------|
| `accounts.viatro.pipegoods.dev` | OK → `accounts.clerk.services` |
| `clerk.viatro.pipegoods.dev` | OK → `frontend-api.clerk.services` |
| `clk._domainkey.viatro.pipegoods.dev` | OK → `dkim1.wyt8yvmgfhgz.clerk.services` |
| `clk2._domainkey.viatro.pipegoods.dev` | OK → `dkim2.wyt8yvmgfhgz.clerk.services` |
| `clkmail.viatro.pipegoods.dev` | OK → `mail.wyt8yvmgfhgz.clerk.services` |

**Importante:** los valores *Target* deben coincidir **exactamente** con la tabla (sin `https://`).

Tras cambios, espera propagación y pulsa **Verify** en Clerk.

---

## 3. Registros DNS de Clerk (copiar tal cual)

Añadir en **Name.com** → DNS de **`pipegoods.dev`**:

| Tipo | Host en Name.com (relativo a `pipegoods.dev`) | FQDN | Target / Value |
|------|-----------------------------------------------|------|----------------|
| CNAME | `accounts.viatro` | `accounts.viatro.pipegoods.dev` | `accounts.clerk.services` |
| CNAME | `clerk.viatro` | `clerk.viatro.pipegoods.dev` | `frontend-api.clerk.services` |
| CNAME | `clk._domainkey.viatro` | `clk._domainkey.viatro.pipegoods.dev` | `dkim1.wyt8yvmgfhgz.clerk.services` |
| CNAME | `clk2._domainkey.viatro` | `clk2._domainkey.viatro.pipegoods.dev` | `dkim2.wyt8yvmgfhgz.clerk.services` |
| CNAME | `clkmail.viatro` | `clkmail.viatro.pipegoods.dev` | `mail.wyt8yvmgfhgz.clerk.services` |

### Errores frecuentes en Name.com

| Incorrecto | Correcto |
|------------|----------|
| Host `accounts` | `accounts.viatro` |
| Host `accounts.viatro.pipegoods.dev` si la UI ya añade el dominio | `accounts.viatro` |
| Target con `https://` | solo hostname |

### Proxy (Cloudflare, etc.)

Si algún día usas proxy naranja, estos CNAME deben ser **DNS only** (sin proxy).

### Verificar desde terminal (opcional)

```bash
dig +short CNAME accounts.viatro.pipegoods.dev
dig +short CNAME clerk.viatro.pipegoods.dev
dig +short CNAME clk._domainkey.viatro.pipegoods.dev
dig +short CNAME clk2._domainkey.viatro.pipegoods.dev
dig +short CNAME clkmail.viatro.pipegoods.dev
```

Cada comando debe devolver el target de la tabla (a veces con punto final `.` al final, es normal).

### Clerk Dashboard

1. [dashboard.clerk.com](https://dashboard.clerk.com) → instancia de **producción**.
2. **Configure** → **Domains** (o **Frontend API** / custom domain).
3. Dominio: `viatro.pipegoods.dev`.
4. Tras crear los CNAME en Vercel → **Verify** / **Revalidate** en cada fila hasta que pasen a verificado.

---

## 4. App en Vercel (dominio principal)

El host `viatro.pipegoods.dev` ya resuelve a Vercel (registro existente en esa zona).

En el proyecto Vercel, confirma:

- Dominio **Production**: `viatro.pipegoods.dev`
- Deploy de la rama de producción asociado a ese dominio

No hace falta un CNAME extra para la app si Vercel ya muestra el dominio como **Valid**.

---

## 5. Variables de entorno (Vercel + local)

Configurar en **Vercel → Project → Settings → Environment Variables** (entorno **Production**). Mismas claves que en desarrollo, valores de la instancia **Production** en Clerk.

| Variable | Dónde obtenerla | Notas |
|----------|-----------------|--------|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk → API Keys → Publishable key (live) | Prefijo `pk_live_…` |
| `CLERK_SECRET_KEY` | Clerk → API Keys → Secret key (live) | Prefijo `sk_live_…`; nunca en cliente |
| `DATABASE_URL` | Prisma Postgres (`.env` local tras `prisma postgres link`) | Solo servidor; no commitear |
| `NEXT_PUBLIC_NOINDEX` | `true` si sigues en beta privada | Opcional |
| Variables R2 | Ver `docs/R2_SETUP.md` | Si usas adjuntos en prod |

Referencia local: `env.example`.

### URLs permitidas en Clerk (Production)

En **Clerk → Configure → Paths** / **Allowed redirect URLs** / **Allowed origins**, incluir al menos:

| Uso | URL |
|-----|-----|
| Origen de la app | `https://viatro.pipegoods.dev` |
| Sign-in (si usas rutas custom) | `https://viatro.pipegoods.dev/sign-in` |
| Sign-up | `https://viatro.pipegoods.dev/sign-up` |
| Tras login (home) | `https://viatro.pipegoods.dev` |

Mantener para desarrollo:

- `https://viatro.localhost` (Portless), según `env.example`

Quitar o no usar en producción URLs de `localhost` en la instancia **live** salvo que las necesites explícitamente.

---

## 6. Base de datos (producción)

- `.env` local: `DATABASE_URL` → Prisma Postgres (producción).
- `.env.local`: Docker `localhost:5433` para `pnpm dev`.
- En Vercel: misma `DATABASE_URL` de producción.
- Migraciones en prod: `pnpm prisma migrate deploy` (schema ya aplicado si seguiste la guía previa).
- **No** ejecutar `prisma db seed` en prod salvo datos de prueba intencionales.

---

## 7. Checklist final

- [ ] 5 CNAME de Clerk creados en Vercel DNS (valores exactos de la §3).
- [ ] Verificación en Clerk Dashboard en verde para los 5 registros.
- [ ] `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` y `CLERK_SECRET_KEY` (live) en Vercel Production.
- [ ] `DATABASE_URL` y R2 en Vercel Production.
- [ ] Orígenes y redirect URLs de Clerk incluyen `https://viatro.pipegoods.dev`.
- [ ] Redeploy en Vercel tras cambiar variables.
- [ ] Probar sign-in / sign-up en `https://viatro.pipegoods.dev`.

---

## 8. Resumen para el agente / soporte

- **Dominio configurado:** `viatro.pipegoods.dev`
- **DNS editable en:** Vercel (zona delegada a `vercel-dns-017.com`).
- **Registros Clerk:** los 5 CNAME están **ausentes**; ninguno apunta a un valor erróneo todavía.
- **Acción:** crear los 5 CNAME en Vercel → Verify en Clerk.
