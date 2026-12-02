# Comidas (#352 / #353)

«¿Qué comemos?»: el hogar compartido guarda su catálogo de platos, lo que comió en cada turno y las sobras, y la API sugiere qué cocinar sin repetir lo reciente. Contrato en `@omni/shared/meals`; diseño y reglas de UI en el canvas «Omni · Comidas».

## Modelo

Todo es por hogar (`householdId`). Platos y comidas guardan `createdById` / `updatedById` (nullable, `SetNull` al borrar la cuenta), como Alacena. Migración `20261201120000_meals`.

| Tabla          | Rol                                                                                                                                                                                                                                              |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `MealDish`     | Plato del catálogo: `name` (1 a 60), `nameNormalized` (único por hogar, `normalizeDishName`: sin mayúsculas, tildes ni espacios de más, con ñ), `slot` (`LUNCH` \| `DINNER` \| `BOTH`), `effort` opcional (`QUICK` \| `ELABORATE`) y `pausedAt`. |
| `Meal`         | Lo que se comió en un turno: `date` (día AR, `@db.Date`) + `slot` (`LUNCH` \| `DINNER`), **único por hogar + fecha + turno**. `kind` `DISH` \| `LEFTOVER` \| `OTHER` \| `SKIPPED`; `dishId` (`SetNull` al borrar el plato); `name`; `isCheat`.   |
| `MealLeftover` | Sobras de una comida con plato: `sourceMealId` único (`Cascade`), `dishId` (`Cascade`), `expiresOn` = fecha de la comida + 3 días, `consumedByMealId` único (`SetNull`): la comida de sobras que las consumió.                                   |
| `MealSettings` | Ajustes del hogar: `repeatWindowDays` (1 a 14, default 4). Sin fila, vale el default.                                                                                                                                                            |

- **Nombre guardado:** cada comida guarda el nombre del plato al registrarse (o el texto libre de `OTHER`); renombrar o borrar el plato no toca el historial. `SKIPPED` no lleva nombre.
- **Sobras pendientes:** de una comida que ya pasó, sin consumir y con `expiresOn >= hoy`. Para comerlas en un turno tienen que venir de un turno anterior y no estar vencidas en la fecha de esa comida (así se pueden cargar comidas pasadas). Vencen solas, sin aviso. Una sobra consumida sigue existiendo: la comida de origen muestra «Dejó sobras» (`leftover.consumed`). Una comida de sobras que vuelve a dejar sobras hereda el vencimiento de las que consumió: encadenarlas no las estira.
- Borrar el plato borra todas sus sobras, pendientes o ya comidas; borrar la comida de origen también. Borrar la comida que las consumió las devuelve a pendientes.

## Endpoints (`/api/meals`, JWT; escrituras con `withHousehold`)

Rutas en `API_PATHS.meals`. Un recurso de otro hogar responde 404.

| Método y ruta                                 | Qué hace                                                                                                                                                                         |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /dishes?status=ACTIVE\|PAUSED&q=`        | Catálogo A-Z (`compareNames`) con `lastEatenOn` (última comida con ese plato, sobras incluidas). `q` busca sin mayúsculas ni tildes.                                             |
| `POST /dishes`                                | Alta. Nombre repetido → 409 «Ya tienen un plato con ese nombre.»                                                                                                                 |
| `POST /dishes/bulk`                           | Típicos del primer uso (`{ names }`, hasta 50): entran como `BOTH`, sin esfuerzo. Saltea los que ya están y devuelve solo los creados (201).                                     |
| `PATCH /dishes/:id`                           | Edita nombre, turno o esfuerzo (409 si el nombre choca).                                                                                                                         |
| `POST /dishes/:id/pause` · `/unpause`         | Pausa o reactiva. Idempotente.                                                                                                                                                   |
| `DELETE /dishes/:id`                          | 204. Borra sus sobras; el historial queda con `dishId: null` y su nombre.                                                                                                        |
| `GET /suggestion?date&slot&exclude=id,id`     | Sorteo (ver abajo). Responde `{ suggestion: { dish, daysSinceLastEaten, fallback }, reason: null }` o `{ suggestion: null, reason: 'NO_DISHES' \| 'EXHAUSTED' }`.                |
| `GET /entries?page=`                          | Historial por días con comidas, más nuevo primero, 10 días por página (`PaginatedResponse<MealDay>`; `total` = días). Los turnos vacíos los completa el cliente.                 |
| `POST /entries`                               | Registra `{ date, slot, kind, … }`. Fecha entre 30 días atrás y mañana (400). Turno ocupado → 409 con `mealSlotTakenMessage` («La cena de hoy ya está registrada.»).             |
| `PUT /entries/:id`                            | Reemplaza lo que se comió (`{ kind, … }`, sin fecha ni turno). Libera las sobras que consumía y, si cambia el plato, borra las que había dejado (409 si esas ya se comieron).    |
| `DELETE /entries/:id`                         | 204.                                                                                                                                                                             |
| `POST /entries/:id/leftovers` · `DELETE` ídem | «Quedaron sobras» / «Ya no quedan sobras». Solo una comida con plato deja sobras (409). Devuelve la comida.                                                                      |
| `GET /leftovers`                              | Sobras pendientes, la que vence primero arriba, con `cookedOn` y `expiresOn`.                                                                                                    |
| `GET /other-names?q=`                         | Autocompletado de «Comimos otra cosa»: textos distintos del hogar (sin mayúsculas ni tildes), el más reciente primero, hasta 10, mirando las últimas 500 comidas de «otra cosa». |
| `GET /settings` · `PUT /settings`             | `{ repeatWindowDays, leftoverDays }`; `leftoverDays` (3) es fijo y solo se informa.                                                                                              |

### Cuerpo de una comida

| `kind`     | Campos             | Qué guarda                                                                             |
| ---------- | ------------------ | -------------------------------------------------------------------------------------- |
| `DISH`     | `dishId`           | Plato del hogar (también uno pausado) y su nombre.                                     |
| `LEFTOVER` | `leftoverId`       | Sobras pendientes (409 «Esas sobras ya no están.» si no); las consume, plato y nombre. |
| `OTHER`    | `name`, `isCheat?` | Texto libre (1 a 60). Nunca entra al catálogo ni se sugiere.                           |
| `SKIPPED`  | —                  | Turno salteado.                                                                        |

### Concurrencia

Las escrituras de comidas compiten entre los dos integrantes: la defensa es el único de hogar + fecha + turno (el P2002 se traduce al 409 con el mensaje del turno), no un chequeo previo. Consumir sobras usa un `updateMany` condicionado a `consumedByMealId: null`: si la otra persona ganó, 409.

## Sugerencia

`pickSuggestion` (`apps/api/src/meals/meals.suggestion.ts`, puro y con tests unitarios):

1. Candidatos: platos activos aptos para el turno (`slot` igual o `BOTH`), fuera del `exclude`. Sin platos aptos → `NO_DISHES`; con platos pero todos excluidos → `EXHAUSTED`.
2. Días desde la última vez = días de `lastEatenOn` a `date` (una comida posterior a `date` cuenta como 0). Comer sobras cuenta como comer el plato.
3. Quedan afuera los comidos hace menos de `repeatWindowDays` días.
4. Entre el resto, sorteo con peso = días desde la última vez, con tope `MEAL_SUGGESTION_MAX_WEIGHT` (30); nunca comido pesa el tope.
5. Si la ventana dejó todo afuera, devuelve el que hace más que no comen con `fallback: true`.

La «próxima comida» (turno según la hora local) y la ronda de «Otra» (`exclude`) viven en el cliente.

## Hogar compartido

Mismo criterio que Alacena ([household.md](./household.md)), en `meals/meals.household.ts`:

- **Unirse:** los platos repetidos por nombre normalizado quedan con el del hogar que recibe; las comidas y sobras que apuntaban al descartado pasan al que queda. Si dos comidas chocan en fecha + turno, queda la del hogar que recibe (se van las sobras que dejó la descartada). Los ajustes del hogar que recibe no cambian.
- **Desvincularse:** quien se va recibe una copia del catálogo, el historial, las sobras (consumidas o no) y los ajustes, con la autoría intacta.
