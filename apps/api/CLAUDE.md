# API — convenciones

Nueva feature: `/new-feature`. Contratos: `packages/shared/CLAUDE.md`.

## Estructura

```
apps/api/src/
  common/http/        HttpError, validatedQuery y la augmentación de Express.User
  common/db/          prisma singleton, lockUserSessions (advisory lock de sesiones), lockHouseholds (advisory lock por hogar)
  common/storage/     AvatarStorage (interfaz + adaptador de Supabase Storage), getAvatarStorage y setAvatarStorageOverride (solo test)
  common/utils/       validate, logger, http-logger (pino-http con redact), error-handler, rate-limit, client-ip, origin-guard, no-store,
                      cookies (set/clear de la sesión), password (hashPassword), not-found (404 JSON bajo /api)
  health/             /api/health (liveness) y /api/health/ready (SELECT 1); públicos, antes del guard
  <feature>/
    <feature>.routes.ts   HTTP, validate, middleware auth, res.json
    <feature>.service.ts  Prisma, TMDB, reglas de negocio — sin req/res
  config.ts · app.ts · main.ts · router.ts
```

Features: `auth`, `media`, `users`, `admin`, `gym`, `pantry`, `meals`, `expenses`, `split-expenses`, `holidays`, `household`, `weather`. Registrar en `src/router.ts` con `router.use('/<feature>', featureRoutes)`.

```ts
import { prisma } from '../common/db';
import { validate, logger } from '../common/utils';
import { someSchema } from '@omni/shared/<domain>';
```

No redefinir schemas Zod si ya existen en `@omni/shared`.

## Detrás del proxy de Vercel

- `ORIGIN_SECRET` es **obligatorio en producción** (el arranque falla sin él). El origin guard exige el header `x-origin-secret` en `/api/*` y solo confía en `x-real-ip` si el request lo pasó; fuera de producción, sin secreto, el guard no actúa.
- `/api/health` y `/api/health/ready` se montan antes del guard y del rate limit global: Render y el keep-alive pegan directo. `/ready` tiene su propio limiter.
- Las cookies de sesión se emiten y borran siempre con `setAccessCookie`/`setRefreshCookie`/`clearCookies` de `common/utils`: el borrado solo funciona si `path` y opciones coinciden.

## Prisma

Schema: `prisma/schema.prisma`. No editar `src/generated/`. Migraciones desde `apps/api/`: `pnpm db:migrate` — ver `docs/api/prisma.md`.

## Validación

`validate(schema)` para body; `validate(schema, 'query')` para query params.

```ts
router.post('/list', validate(addMediaItemSchema), async (req, res) => { ... });
```

> `validate` define `req.query` como propiedad propia para que la coerción de Zod persista: en Express 5 el getter de `req.query` reparsea el query string en **cada** acceso y descartaría los valores convertidos.

## Auth

- Rutas protegidas: `authenticateJwt` (cookie `access_token` **o** `Authorization: Bearer`).
- Login/refresh: setean cookies (web) **y** devuelven `accessToken` + `refreshToken` en el JSON (mobile).
- Refresh acepta token por cookie, Bearer o body `{ refreshToken }`.
- Vigencia del refresh token: la app mobile se identifica con el header `X-Client: mobile` (`CLIENT_HEADER`/`MOBILE_CLIENT` de `@omni/shared/auth`) en login y refresh y recibe `JWT_REFRESH_EXPIRES_IN_MOBILE` (90d) desde cada refresh; sin el header, `JWT_REFRESH_EXPIRES_IN` (7d, el de la cookie de la web). No se deduce del body: React Native en Android también manda las cookies.
- `POST /auth/logout-all` (`authenticateJwt`) borra todos los refresh tokens del usuario y las cookies; los access tokens ya emitidos valen hasta vencer.
- Logout no usa `authenticateJwt`: `authenticateLogout` (estrategia `logout`, nunca rechaza) extrae el refresh token del body o, si no, de la cookie. El handler no lee `req.cookies` directo: las rutas que mutan y usan cookies van detrás de `passport.authenticate` con `session: false`, que CodeQL reconoce. Es idempotente y siempre llama a `clearCookies`.
- Refresh tokens: en la base va el sha256 (`hashRefreshToken`), nunca bcrypt. Toda escritura de `RefreshToken` va en una transacción que empieza con `lockUserSessions(tx, userId)`. Ver "Auth dual" en `docs/architecture.md`.
- El logger HTTP (`createHttpLogger`) redacta los headers con credenciales: no montar `pino-http` directo.
- Admin: `authenticateJwt` + `requireAdmin`.
- Tipos: `AuthTokensResponse`, `refreshTokenBodySchema` en `@omni/shared/auth`.

## Hogar

`media`, `pantry` y `meals` se scopean por hogar, no por usuario: los services reciben `userId` y resuelven el hogar con `getHouseholdId(userId)` de `household.service`. Las altas guardan `householdId` y `createdById`; `pantry` además guarda `updatedById` en altas y cambios. Toda cuenta nueva se crea con su `HouseholdMember` y su `Household` anidados (`users.service.create`, seed, `createUser` de los tests). Cualquier cambio de integrantes (invitar, unirse, desvincular, borrar la cuenta) corre en una transacción que empieza con `lockHouseholds`. Toda escritura de `media`/`pantry`/`meals` entra por `withHousehold`, que resuelve el hogar, lo bloquea y lo revalida (409 si una unión lo movió) para no escribir en uno que una unión está por borrar; las lecturas usan `getHouseholdId`, que solo resuelve el hogar, sin lock. Detalle y postura de RLS en `docs/api/household.md`.

## Código de barras

`pantry/barcode.service.ts` resuelve y registra escaneos; `open-food-facts.service.ts` es la única salida a Open Food Facts (cupo propio de 10/min, 8 por persona, `User-Agent` de `config.openFoodFacts`) y `open-food-facts.parser.ts` traduce la respuesta sin red ni base. El caché vive en `BarcodeCatalogEntry` y una falla del proveedor nunca se guarda como "no encontrado". Vincular un código solo pasa por `POST /pantry/products/scan`; `PATCH` solo lo desvincula. Contrato y reglas: `docs/api/pantry-barcode.md`.

## Errores

Las rutas no llevan `try/catch`: Express 5 propaga los rechazos de los handlers async al handler global (`common/utils/error-handler.ts`). Los errores de dominio se lanzan con `throw new HttpError(status, message)` de `common/http`, nunca con un literal. En rutas autenticadas, `req.user!` tiene `userId`, `username` y `role`; el query ya validado se lee con `validatedQuery<T>(req)`.

## Foto de perfil

`PUT`/`DELETE /users/avatar` (`users/avatar.service.ts`): multipart con `multer` (`memoryStorage`, tope `AVATAR_MAX_BYTES`), formato por magic bytes (`detectAvatarImage`, nunca el `Content-Type` ni el nombre) y almacenamiento en Supabase Storage con la service key (`SUPABASE_URL` + `SUPABASE_SERVICE_ROLE_KEY`, juntas o ninguna; sin ellas 503). Siempre a través de `getAvatarStorage()`, no con `createClient` en un service. Al reemplazar o borrar (también al borrar la cuenta) se elimina el objeto anterior con `discardAvatarObject`, que nunca falla. Setup del bucket y contrato: `docs/api/avatar-storage.md`.

## Consultas

Evitar N+1: resolver colecciones con un `findMany({ where: { id: { in: ids } } })` en vez de un query por ítem dentro de un loop.

## Rate limiting

Usar `createRateLimiter` de `common/utils`, no `express-rate-limit` directo: permite apagar los límites fuera de producción con `RATE_LIMIT_DISABLED`, que es lo que necesita la suite E2E (los límites son por IP). Patrón en `auth.routes.ts`, `media.routes.ts`, `users.routes.ts`.

## Tests

| Capa        | Archivo                                        | Mock service | BD  |
| ----------- | ---------------------------------------------- | ------------ | --- |
| Integración | `__tests__/integration/*.integration.test.ts`  | No           | Sí  |
| Unitarios   | `__tests__/*.test.ts` (schemas, utils, reglas) | No           | No  |

Supertest + PostgreSQL real + JWT real; cada test corre en una transacción que se revierte contra `db-test`. Solo se mockea lo que sale a internet: `tmdb.service`, `open-meteo.service`, `nominatim.service`, `open-food-facts.service` y el storage de fotos (`createFakeAvatarStorage()` + `setAvatarStorageOverride`). Patrón completo: `docs/api/route-testing.md`.

A supertest se le pasa un servidor en loopback, nunca la app suelta: `await createIntegrationApp()` o `await listenOnLoopback(app)`.

```bash
docker compose up -d db-test
pnpm --filter api db:test:reset
pnpm --filter api test        # unit + integración
pnpm --filter api test:unit   # solo unit, sin Docker
```
