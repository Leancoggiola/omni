# Hogar compartido (#59 / #222)

Dos personas comparten alacena (productos y lista de compras), la lista de películas y series y Comidas (catálogo, historial, sobras y ajustes). Gimnasio, gastos y el resto siguen siendo por usuario.

## Modelo

| Tabla             | Rol                                                                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `Household`       | Contenedor de los datos compartidos.                                                                                            |
| `HouseholdMember` | `userId` único: una persona está en un solo hogar. Máximo 2 por hogar.                                                          |
| `HouseholdInvite` | Código de un solo uso, hasheado (HMAC-SHA256 con clave derivada del secreto de refresh), vigente 48 h, revocable (`revokedAt`). |

`MediaItem`, `PantryProduct` y `PantryShoppingListItem` pasan de `userId` a `householdId` y guardan `createdById` (nullable, `SetNull` al borrar la cuenta). La migración `20261031120000_household_sharing` da un hogar a cada usuario existente (`hh_<userId>`) y rellena ambas columnas.

## Alacena: autoría y edición

`PantryProduct` y `PantryShoppingListItem` guardan también `updatedById` (nullable, `SetNull` al borrar la cuenta; migración `20261106120000_pantry_updated_by`). Se escribe en cada alta y cambio: crear, editar, completar, destildar y `generate`. Los tipos de `@omni/shared/pantry` lo exponen junto a `createdById`.

Endpoints de la lista de compras que cambian ítems (todos con `withHousehold`):

| Endpoint                                                | Qué hace                                                                                                                |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `PATCH /api/pantry/shopping-list/items/:itemId`         | Cambia `quantityToBuy` de un ítem pendiente. 409 si ya está comprado, 404 si no es del hogar.                           |
| `PATCH /api/pantry/shopping-list/items/:itemId/uncheck` | Destilda un ítem comprado. No revierte el stock que sumó al marcarlo. 409 si no estaba marcado, 404 si no es del hogar. |

`POST /shopping-list/generate` recalcula la cantidad de los ítems AUTO pendientes: una edición manual sobre uno de ellos se pierde en la próxima generación.

## Reglas

- **Máximo 2 integrantes** y cambios de integrantes serializados con `lockHouseholds` (advisory lock por hogar, en orden de id). La base no impone el tope: un script, el seed o SQL manual que no pase por `lockHouseholds` puede violarlo.
- **Invitación:** un código vivo por hogar (generar otro revoca el anterior). Vencido, usado, revocado o inexistente responden igual (404). `preview` y `accept` comparten un rate limit estricto (10 por 15 min); generar el código tiene el suyo, más laxo. Rotar `JWT_REFRESH_SECRET` invalida las invitaciones pendientes, porque la clave del HMAC deriva de él.
- **Unión:** los repetidos (película por `tmdbId` + tipo, producto por nombre normalizado o, si no, por código de barras) quedan con el registro del hogar que recibe; el código de un producto descartado no se traslada al que queda. Los ítems de compra que apuntaban a un producto descartado pasan al equivalente del hogar que recibe.
- **Desvincular:** quien se va recibe un hogar nuevo con una copia del estado actual, códigos de barras incluidos; quien se queda conserva todo. No requiere aprobación.
- **Comidas** (`MealDish`, `Meal`, `MealLeftover`, `MealSettings`): al unirse, los platos repetidos por nombre normalizado quedan con el del hogar que recibe (comidas y sobras pasan al que queda) y en un choque de fecha + turno queda la comida del hogar que recibe; al desvincularse, quien se va recibe una copia de todo. Detalle en [meals.md](./meals.md).
- **Borrar la cuenta** equivale a desvincular sin copia; el hogar se elimina solo si era el último integrante.

## Endpoints

`GET /api/household` · `POST /api/household/invite` · `DELETE /api/household/invite` · `POST /api/household/invite/preview` · `POST /api/household/invite/accept` · `POST /api/household/leave`

## Clientes (web y mobile)

- `useHousehold` y `useItemAuthor` viven en `core/household` de cada cliente: Perfil y media los comparten sin que una feature importe a otra. `useHousehold` es `useSWR` (la pareja cambia el hogar por fuera, sin push).
- Card "Hogar compartido" en Perfil (`HouseholdCard`): solo, invitación pendiente y vinculado. El código recién generado vive en estado hasta cerrar el modal (web) o la hoja (mobile); el GET nunca lo devuelve.
- Unirse o desvincularse invalida `household.current` y `media.list`. La alacena todavía no tiene cliente: cuando lo tenga, su key se suma a `refreshSharedData` de `useHouseholdActions`.
- Errores del código (`getInviteErrorMessage` de `@omni/shared/household`): 404 un solo mensaje, 429 genérico, 409 con el texto de la API.
- La lista de media es compartida: `useMyMediaList` (web y mobile) revalida al enfocar y se refresca cada `MEDIA_LIST_REFRESH_MS` (20 s) solo con la pantalla visible; en mobile, `SWRProvider` da `isVisible` según `AppState`, el hook pausa el refresco sin foco de pantalla y `useRevalidateOnFocus` (`@/shared/navigation`) revalida al volver a la pestaña.
- Autoría: `resolveItemAuthor` (shared). `createdById` nulo es "Cuenta eliminada"; un id que ya no es integrante no muestra nada.

## RLS (verificado en `omni-dev`, solo lectura)

Relevado el 2026-10-31 con la Management API de Supabase:

- Los advisors de seguridad no devuelven hallazgos.
- RLS está **desactivado** en todas las tablas de `public` (incluidas `MediaItem`, `PantryProduct`, `PantryShoppingListItem`) y no hay policies.
- `anon` y `authenticated` tienen todos los privilegios sobre esas tablas.
- La Data API (PostgREST) tiene `db_schema` vacío: no expone ningún esquema, así que hoy las tablas no son accesibles por ese camino.

La API de Express sigue siendo la única puerta, como se decidió en #59; la regla pasa de "es mío" a "es de mi hogar". Las tablas nuevas (`Household*`) siguen la misma postura. Si algún día se expone `public` por la Data API, hay que activar RLS y quitar los grants a `anon`/`authenticated` antes de hacerlo. Producción no se consultó.
