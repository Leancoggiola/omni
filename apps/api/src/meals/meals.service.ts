import { appDateKey, compareNames, parseIsoDateString } from '@omni/shared/common';
import type { PaginatedResponse } from '@omni/shared/common';
import {
  MEAL_HISTORY_PAGE_DAYS,
  MEAL_LEFTOVER_DAYS,
  MEAL_OTHER_NAMES_LIMIT,
  MEAL_REPEAT_WINDOW_DEFAULT_DAYS,
  addDaysToIsoDate,
  isMealDateInRange,
  mealSlotTakenMessage,
  normalizeDishName,
} from '@omni/shared/meals';
import type {
  CreateMealDishPayload,
  CreateMealDishesBulkPayload,
  CreateMealPayload,
  ListMealDishesParams,
  ListMealsParams,
  Meal,
  MealContentPayload,
  MealDay,
  MealDish,
  MealLeftover,
  MealOtherNamesParams,
  MealSettings,
  MealSlot,
  MealSuggestion,
  MealSuggestionParams,
  UpdateMealDishPayload,
  UpdateMealSettingsPayload,
} from '@omni/shared/meals';

import { prisma } from '../common/db';
import type { PrismaTransactionClient } from '../common/db';
import { HttpError } from '../common/http';
import { toIsoDateString, toIsoDateTimeString } from '../common/utils/lifestyle';
import type { MealDish as PrismaMealDish, Prisma } from '../generated/prisma/client';
import { getHouseholdId, withHousehold } from '../household/household.service';
import { pickSuggestion } from './meals.suggestion';

type Client = PrismaTransactionClient;

const DUPLICATE_DISH_MESSAGE = 'Ya tienen un plato con ese nombre.';
const DISH_NOT_FOUND_MESSAGE = 'Ese plato ya no existe';
const MEAL_NOT_FOUND_MESSAGE = 'Esa comida ya no existe';
const LEFTOVER_GONE_MESSAGE = 'Esas sobras ya no están.';
const LEFTOVERS_EATEN_MESSAGE = 'Las sobras de esta comida ya se comieron: borrá primero esa comida.';
const OTHER_NAMES_SCAN_MAX = 500;
const DATE_OUT_OF_RANGE_MESSAGE = 'La fecha tiene que estar entre los últimos 30 días y mañana.';

const mealInclude = {
  leftover: { select: { id: true, expiresOn: true, consumedByMealId: true } },
} satisfies Prisma.MealInclude;

type MealRow = Prisma.MealGetPayload<{ include: typeof mealInclude }>;

const SLOT_ORDER: Record<MealSlot, number> = { LUNCH: 0, DINNER: 1 };

/** Error de constraint único de Prisma (P2002). */
function isUniqueViolation(error: unknown): boolean {
  return (error as { code?: string } | null)?.code === 'P2002';
}

function mapDish(row: PrismaMealDish, lastEatenOn: string | null): MealDish {
  return {
    id: row.id,
    createdById: row.createdById,
    updatedById: row.updatedById,
    name: row.name,
    slot: row.slot,
    effort: row.effort,
    pausedAt: row.pausedAt ? toIsoDateTimeString(row.pausedAt) : null,
    lastEatenOn,
    createdAt: toIsoDateTimeString(row.createdAt),
    updatedAt: toIsoDateTimeString(row.updatedAt),
  };
}

function mapMeal(row: MealRow): Meal {
  return {
    id: row.id,
    createdById: row.createdById,
    updatedById: row.updatedById,
    date: toIsoDateString(row.date),
    slot: row.slot,
    kind: row.kind,
    dishId: row.dishId,
    name: row.name,
    isCheat: row.isCheat,
    leftover: row.leftover
      ? {
          id: row.leftover.id,
          expiresOn: toIsoDateString(row.leftover.expiresOn),
          consumed: row.leftover.consumedByMealId !== null,
        }
      : null,
    createdAt: toIsoDateTimeString(row.createdAt),
    updatedAt: toIsoDateTimeString(row.updatedAt),
  };
}

/**
 * Última fecha en que el hogar comió cada plato, contando las comidas de sobras (comer sobras es comer el plato). Con
 * `dishIds` se limita a esos platos.
 */
async function lastEatenByDish(client: Client, householdId: string, dishIds?: string[]) {
  const rows = await client.meal.groupBy({
    by: ['dishId'],
    where: {
      householdId,
      kind: { in: ['DISH', 'LEFTOVER'] },
      dishId: dishIds ? { in: dishIds } : { not: null },
    },
    _max: { date: true },
  });
  const byDish = new Map<string, string>();
  for (const row of rows) {
    if (row.dishId && row._max.date) byDish.set(row.dishId, toIsoDateString(row._max.date));
  }
  return byDish;
}

async function mapSingleDish(client: Client, householdId: string, row: PrismaMealDish): Promise<MealDish> {
  const lastEaten = await lastEatenByDish(client, householdId, [row.id]);
  return mapDish(row, lastEaten.get(row.id) ?? null);
}

async function findHouseholdDish(client: Client, householdId: string, dishId: string) {
  const dish = await client.mealDish.findFirst({ where: { id: dishId, householdId } });
  if (!dish) throw new HttpError(404, DISH_NOT_FOUND_MESSAGE);
  return dish;
}

async function findHouseholdMeal(client: Client, householdId: string, mealId: string) {
  const meal = await client.meal.findFirst({ where: { id: mealId, householdId }, include: mealInclude });
  if (!meal) throw new HttpError(404, MEAL_NOT_FOUND_MESSAGE);
  return meal;
}

async function getRepeatWindowDays(client: Client, householdId: string): Promise<number> {
  const settings = await client.mealSettings.findUnique({ where: { householdId } });
  return settings?.repeatWindowDays ?? MEAL_REPEAT_WINDOW_DEFAULT_DAYS;
}

/** Catálogo del hogar en orden alfabético (`compareNames`), con filtro de activos o pausados y búsqueda sin tildes. */
export async function listDishes(userId: string, params: ListMealDishesParams): Promise<MealDish[]> {
  const householdId = await getHouseholdId(userId);
  const q = params.q ? normalizeDishName(params.q) : '';
  const rows = await prisma.mealDish.findMany({
    where: {
      householdId,
      ...(params.status === 'ACTIVE' && { pausedAt: null }),
      ...(params.status === 'PAUSED' && { pausedAt: { not: null } }),
      ...(q && { nameNormalized: { contains: q } }),
    },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
  });
  const lastEaten = await lastEatenByDish(prisma, householdId);
  return rows.sort((a, b) => compareNames(a.name, b.name)).map(row => mapDish(row, lastEaten.get(row.id) ?? null));
}

/** Alta de un plato; el nombre es único por hogar sin mayúsculas ni tildes (409). */
export async function createDish(userId: string, dto: CreateMealDishPayload): Promise<MealDish> {
  const nameNormalized = normalizeDishName(dto.name);
  return withHousehold(userId, async (tx, householdId) => {
    const existing = await tx.mealDish.findUnique({
      where: { householdId_nameNormalized: { householdId, nameNormalized } },
    });
    if (existing) throw new HttpError(409, DUPLICATE_DISH_MESSAGE);
    try {
      const dish = await tx.mealDish.create({
        data: {
          householdId,
          createdById: userId,
          updatedById: userId,
          name: dto.name.trim(),
          nameNormalized,
          slot: dto.slot,
          effort: dto.effort ?? null,
        },
      });
      return mapDish(dish, null);
    } catch (error) {
      if (isUniqueViolation(error)) throw new HttpError(409, DUPLICATE_DISH_MESSAGE);
      throw error;
    }
  });
}

/**
 * Alta en lote de los platos típicos del primer uso: entran para los dos turnos y sin esfuerzo. Los que el hogar ya
 * tiene (o vienen repetidos en el pedido) se saltean en silencio; devuelve solo los creados, en orden alfabético.
 */
export async function createDishesBulk(userId: string, dto: CreateMealDishesBulkPayload): Promise<MealDish[]> {
  return withHousehold(userId, async (tx, householdId) => {
    const existing = await tx.mealDish.findMany({ where: { householdId }, select: { nameNormalized: true } });
    const taken = new Set(existing.map(dish => dish.nameNormalized));
    const data: Prisma.MealDishCreateManyInput[] = [];
    for (const rawName of dto.names) {
      const name = rawName.trim();
      const nameNormalized = normalizeDishName(name);
      if (taken.has(nameNormalized)) continue;
      taken.add(nameNormalized);
      data.push({ householdId, createdById: userId, updatedById: userId, name, nameNormalized, slot: 'BOTH' });
    }
    const created = await tx.mealDish.createManyAndReturn({ data });
    return created.sort((a, b) => compareNames(a.name, b.name)).map(row => mapDish(row, null));
  });
}

/** Edita nombre, turno o esfuerzo. Renombrar no toca el historial: cada comida guarda su nombre. */
export async function updateDish(userId: string, dishId: string, dto: UpdateMealDishPayload): Promise<MealDish> {
  return withHousehold(userId, async (tx, householdId) => {
    const current = await findHouseholdDish(tx, householdId, dishId);
    let nameNormalized = current.nameNormalized;
    if (dto.name !== undefined && normalizeDishName(dto.name) !== current.nameNormalized) {
      nameNormalized = normalizeDishName(dto.name);
      const conflict = await tx.mealDish.findUnique({
        where: { householdId_nameNormalized: { householdId, nameNormalized } },
      });
      if (conflict) throw new HttpError(409, DUPLICATE_DISH_MESSAGE);
    }
    const dish = await tx.mealDish.update({
      where: { id: dishId },
      data: {
        updatedById: userId,
        ...(dto.name !== undefined && { name: dto.name.trim(), nameNormalized }),
        ...(dto.slot !== undefined && { slot: dto.slot }),
        ...(dto.effort !== undefined && { effort: dto.effort }),
      },
    });
    return mapSingleDish(tx, householdId, dish);
  });
}

/** Pausa (saca del sorteo y de «Elegir yo» sin borrarlo) o reactiva un plato. Idempotente. */
export async function setDishPaused(userId: string, dishId: string, paused: boolean): Promise<MealDish> {
  return withHousehold(userId, async (tx, householdId) => {
    const current = await findHouseholdDish(tx, householdId, dishId);
    if ((current.pausedAt !== null) === paused) return mapSingleDish(tx, householdId, current);
    const dish = await tx.mealDish.update({
      where: { id: dishId },
      data: { updatedById: userId, pausedAt: paused ? new Date() : null },
    });
    return mapSingleDish(tx, householdId, dish);
  });
}

/** Borra el plato y todas sus sobras (pendientes o ya comidas); las comidas del historial quedan con su nombre. */
export async function deleteDish(userId: string, dishId: string): Promise<void> {
  await withHousehold(userId, async (tx, householdId) => {
    const { count } = await tx.mealDish.deleteMany({ where: { id: dishId, householdId } });
    if (count === 0) throw new HttpError(404, DISH_NOT_FOUND_MESSAGE);
  });
}

/**
 * Sugerencia para un turno: sorteo con peso (`pickSuggestion`) entre los platos activos aptos para el turno que no
 * están en `exclude`. Sin platos aptos responde `NO_DISHES`; si los hay pero el `exclude` los descartó a todos,
 * `EXHAUSTED`.
 */
export async function getSuggestion(userId: string, params: MealSuggestionParams): Promise<MealSuggestion> {
  const householdId = await getHouseholdId(userId);
  const [dishes, windowDays] = await Promise.all([
    prisma.mealDish.findMany({
      where: { householdId, pausedAt: null, slot: { in: [params.slot, 'BOTH'] } },
    }),
    getRepeatWindowDays(prisma, householdId),
  ]);
  if (dishes.length === 0) return { suggestion: null, reason: 'NO_DISHES' };

  const excluded = new Set(params.exclude);
  const candidates = dishes.filter(dish => !excluded.has(dish.id));
  if (candidates.length === 0) return { suggestion: null, reason: 'EXHAUSTED' };

  const lastEaten = await lastEatenByDish(
    prisma,
    householdId,
    candidates.map(dish => dish.id)
  );
  const pick = pickSuggestion(
    candidates.map(dish => ({ id: dish.id, name: dish.name, lastEatenOn: lastEaten.get(dish.id) ?? null })),
    { date: params.date, windowDays }
  );
  const dish = candidates.find(candidate => candidate.id === pick?.id);
  if (!pick || !dish) return { suggestion: null, reason: 'EXHAUSTED' };
  return {
    suggestion: {
      dish: mapDish(dish, lastEaten.get(dish.id) ?? null),
      daysSinceLastEaten: pick.daysSinceLastEaten,
      fallback: pick.fallback,
    },
    reason: null,
  };
}

/**
 * Historial paginado por días con comidas, del más nuevo al más viejo (`MEAL_HISTORY_PAGE_DAYS` por página). Cada
 * día trae sus comidas en orden de turno; los turnos sin registrar los completa el cliente.
 */
export async function listMeals(userId: string, params: ListMealsParams): Promise<PaginatedResponse<MealDay>> {
  const householdId = await getHouseholdId(userId);
  const limit = MEAL_HISTORY_PAGE_DAYS;
  const [days, [counted]] = await Promise.all([
    prisma.meal.groupBy({
      by: ['date'],
      where: { householdId },
      orderBy: { date: 'desc' },
      skip: (params.page - 1) * limit,
      take: limit,
    }),
    prisma.$queryRaw<{ total: bigint }[]>`
      SELECT COUNT(DISTINCT "date") AS total FROM "Meal" WHERE "householdId" = ${householdId}`,
  ]);
  const pageDates = days.map(day => day.date);
  const rows = await prisma.meal.findMany({
    where: { householdId, date: { in: pageDates } },
    include: mealInclude,
  });
  const byDate = new Map<string, Meal[]>();
  for (const row of rows) {
    const meal = mapMeal(row);
    byDate.set(meal.date, [...(byDate.get(meal.date) ?? []), meal]);
  }
  const items = pageDates.map(date => {
    const key = toIsoDateString(date);
    const meals = (byDate.get(key) ?? []).sort((a, b) => SLOT_ORDER[a.slot] - SLOT_ORDER[b.slot]);
    return { date: key, meals };
  });
  return { items, total: Number(counted?.total ?? 0), page: params.page, limit };
}

interface ResolvedContent {
  kind: Meal['kind'];
  dishId: string | null;
  name: string | null;
  isCheat: boolean;
  leftoverId: string | null;
}

interface MealPlacement {
  id: string | null;
  date: string;
  slot: MealSlot;
}

/** Orden cronológico de un turno: `YYYY-MM-DD:0` es el almuerzo y `:1` la cena de ese día. */
function placementKey(date: string, slot: MealSlot): string {
  return `${date}:${SLOT_ORDER[slot]}`;
}

/**
 * Traduce qué se comió a las columnas de la comida: el nombre del plato se guarda al registrar. Unas sobras tienen que
 * estar sin consumir por otra comida, venir de un turno anterior al de la comida (`target`) y no estar vencidas en su
 * fecha; `target.id` es la comida que se está reemplazando, si hay.
 */
async function resolveContent(
  tx: Client,
  householdId: string,
  content: MealContentPayload,
  target: MealPlacement
): Promise<ResolvedContent> {
  switch (content.kind) {
    case 'DISH': {
      const dish = await findHouseholdDish(tx, householdId, content.dishId);
      return { kind: 'DISH', dishId: dish.id, name: dish.name, isCheat: false, leftoverId: null };
    }
    case 'LEFTOVER': {
      const leftover = await tx.mealLeftover.findFirst({
        where: { id: content.leftoverId, householdId },
        include: { dish: { select: { name: true } }, sourceMeal: { select: { date: true, slot: true } } },
      });
      const pending =
        leftover &&
        leftover.consumedByMealId === null &&
        placementKey(toIsoDateString(leftover.sourceMeal.date), leftover.sourceMeal.slot) <
          placementKey(target.date, target.slot) &&
        toIsoDateString(leftover.expiresOn) >= target.date;
      if (!pending) throw new HttpError(409, LEFTOVER_GONE_MESSAGE);
      return {
        kind: 'LEFTOVER',
        dishId: leftover.dishId,
        name: leftover.dish.name,
        isCheat: false,
        leftoverId: leftover.id,
      };
    }
    case 'OTHER':
      return { kind: 'OTHER', dishId: null, name: content.name.trim(), isCheat: content.isCheat, leftoverId: null };
    case 'SKIPPED':
      return { kind: 'SKIPPED', dishId: null, name: null, isCheat: false, leftoverId: null };
  }
}

/** Marca las sobras como consumidas por la comida; si otra comida ganó la carrera, 409. */
async function consumeLeftover(tx: Client, leftoverId: string, mealId: string): Promise<void> {
  const { count } = await tx.mealLeftover.updateMany({
    where: { id: leftoverId, consumedByMealId: null },
    data: { consumedByMealId: mealId },
  });
  if (count === 0) throw new HttpError(409, LEFTOVER_GONE_MESSAGE);
}

/**
 * Registra la comida de un turno. La fecha va de 30 días atrás a mañana (400). El turno ocupado lo defiende el único
 * de hogar + fecha + turno, no un chequeo previo: los dos integrantes pueden registrar a la vez y el segundo recibe 409.
 */
export async function createMeal(userId: string, dto: CreateMealPayload): Promise<Meal> {
  const today = appDateKey();
  if (!isMealDateInRange(dto.date, today)) throw new HttpError(400, DATE_OUT_OF_RANGE_MESSAGE);
  return withHousehold(userId, async (tx, householdId) => {
    const content = await resolveContent(tx, householdId, dto, { id: null, date: dto.date, slot: dto.slot });
    let mealId: string;
    try {
      const created = await tx.meal.create({
        data: {
          householdId,
          createdById: userId,
          updatedById: userId,
          date: parseIsoDateString(dto.date),
          slot: dto.slot,
          kind: content.kind,
          dishId: content.dishId,
          name: content.name,
          isCheat: content.isCheat,
        },
        select: { id: true },
      });
      mealId = created.id;
    } catch (error) {
      if (isUniqueViolation(error)) throw new HttpError(409, mealSlotTakenMessage(dto.date, dto.slot, today));
      throw error;
    }
    if (content.leftoverId) await consumeLeftover(tx, content.leftoverId, mealId);
    return mapMeal(await findHouseholdMeal(tx, householdId, mealId));
  });
}

/**
 * Reemplaza lo que se comió en un turno (misma fecha y turno). Libera las sobras que consumía la comida anterior y, si
 * cambió el plato, borra las sobras que había dejado: eran del plato viejo. Si esas sobras ya se comieron, 409: la
 * comida de sobras quedaría apuntando a un plato que según el historial nunca se cocinó.
 */
export async function replaceMeal(userId: string, mealId: string, dto: MealContentPayload): Promise<Meal> {
  return withHousehold(userId, async (tx, householdId) => {
    const current = await findHouseholdMeal(tx, householdId, mealId);
    await tx.mealLeftover.updateMany({ where: { consumedByMealId: mealId }, data: { consumedByMealId: null } });
    const content = await resolveContent(tx, householdId, dto, {
      id: mealId,
      date: toIsoDateString(current.date),
      slot: current.slot,
    });
    if (content.dishId !== current.dishId) {
      if (current.leftover?.consumedByMealId) throw new HttpError(409, LEFTOVERS_EATEN_MESSAGE);
      await tx.mealLeftover.deleteMany({ where: { sourceMealId: mealId } });
    }
    await tx.meal.update({
      where: { id: mealId },
      data: {
        updatedById: userId,
        kind: content.kind,
        dishId: content.dishId,
        name: content.name,
        isCheat: content.isCheat,
      },
    });
    if (content.leftoverId) await consumeLeftover(tx, content.leftoverId, mealId);
    return mapMeal(await findHouseholdMeal(tx, householdId, mealId));
  });
}

/** Borra una comida: se van con ella las sobras que dejó y vuelven a estar pendientes las que había consumido. */
export async function deleteMeal(userId: string, mealId: string): Promise<void> {
  await withHousehold(userId, async (tx, householdId) => {
    const { count } = await tx.meal.deleteMany({ where: { id: mealId, householdId } });
    if (count === 0) throw new HttpError(404, MEAL_NOT_FOUND_MESSAGE);
  });
}

/**
 * «Quedaron sobras»: solo una comida con plato puede dejarlas y vencen `MEAL_LEFTOVER_DAYS` días después de la comida.
 * Una comida de sobras que vuelve a dejar sobras hereda el vencimiento de las que consumió: encadenarlas no las
 * estira. Si ya estaban marcadas devuelve la comida tal cual.
 */
export async function markLeftovers(userId: string, mealId: string): Promise<Meal> {
  return withHousehold(userId, async (tx, householdId) => {
    const meal = await findHouseholdMeal(tx, householdId, mealId);
    if (meal.leftover) return mapMeal(meal);
    if (!meal.dishId) throw new HttpError(409, 'Solo una comida del catálogo puede dejar sobras.');
    const consumed =
      meal.kind === 'LEFTOVER'
        ? await tx.mealLeftover.findUnique({ where: { consumedByMealId: meal.id }, select: { expiresOn: true } })
        : null;
    await tx.mealLeftover.create({
      data: {
        householdId,
        dishId: meal.dishId,
        sourceMealId: meal.id,
        expiresOn:
          consumed?.expiresOn ?? parseIsoDateString(addDaysToIsoDate(toIsoDateString(meal.date), MEAL_LEFTOVER_DAYS)),
      },
    });
    return mapMeal(await findHouseholdMeal(tx, householdId, mealId));
  });
}

/** «Ya no quedan sobras»: borra la marca de la comida, consumida o no. Idempotente. */
export async function unmarkLeftovers(userId: string, mealId: string): Promise<Meal> {
  return withHousehold(userId, async (tx, householdId) => {
    await findHouseholdMeal(tx, householdId, mealId);
    await tx.mealLeftover.deleteMany({ where: { sourceMealId: mealId } });
    return mapMeal(await findHouseholdMeal(tx, householdId, mealId));
  });
}

/** Sobras pendientes (de una comida que ya pasó, sin consumir y sin vencer), la que vence primero arriba. */
export async function listLeftovers(userId: string): Promise<MealLeftover[]> {
  const householdId = await getHouseholdId(userId);
  const today = parseIsoDateString(appDateKey());
  const rows = await prisma.mealLeftover.findMany({
    where: {
      householdId,
      consumedByMealId: null,
      expiresOn: { gte: today },
      sourceMeal: { date: { lte: today } },
    },
    include: { dish: { select: { name: true } }, sourceMeal: { select: { date: true } } },
    orderBy: [{ expiresOn: 'asc' }, { createdAt: 'asc' }, { id: 'asc' }],
  });
  return rows.map(row => ({
    id: row.id,
    dishId: row.dishId,
    name: row.dish.name,
    sourceMealId: row.sourceMealId,
    cookedOn: toIsoDateString(row.sourceMeal.date),
    expiresOn: toIsoDateString(row.expiresOn),
  }));
}

/**
 * Autocompletado de «Comimos otra cosa»: textos distintos que el hogar ya cargó (sin distinguir mayúsculas ni tildes),
 * el más reciente primero y con la última forma en que se escribió. Mira las últimas `OTHER_NAMES_SCAN_MAX` comidas.
 */
export async function listOtherNames(userId: string, params: MealOtherNamesParams): Promise<string[]> {
  const householdId = await getHouseholdId(userId);
  const rows = await prisma.meal.findMany({
    where: { householdId, kind: 'OTHER', name: { not: null } },
    select: { name: true },
    orderBy: [{ date: 'desc' }, { updatedAt: 'desc' }],
    take: OTHER_NAMES_SCAN_MAX,
  });
  const q = params.q ? normalizeDishName(params.q) : '';
  const seen = new Set<string>();
  const names: string[] = [];
  for (const { name } of rows) {
    if (!name) continue;
    const key = normalizeDishName(name);
    if (seen.has(key) || !key.includes(q)) continue;
    seen.add(key);
    names.push(name);
    if (names.length === MEAL_OTHER_NAMES_LIMIT) break;
  }
  return names;
}

function toSettings(repeatWindowDays: number): MealSettings {
  return { repeatWindowDays, leftoverDays: MEAL_LEFTOVER_DAYS };
}

export async function getSettings(userId: string): Promise<MealSettings> {
  const householdId = await getHouseholdId(userId);
  return toSettings(await getRepeatWindowDays(prisma, householdId));
}

export async function updateSettings(userId: string, dto: UpdateMealSettingsPayload): Promise<MealSettings> {
  return withHousehold(userId, async (tx, householdId) => {
    const settings = await tx.mealSettings.upsert({
      where: { householdId },
      create: { householdId, repeatWindowDays: dto.repeatWindowDays },
      update: { repeatWindowDays: dto.repeatWindowDays },
    });
    return toSettings(settings.repeatWindowDays);
  });
}
