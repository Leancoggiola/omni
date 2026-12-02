import type { PrismaTransactionClient } from '../common/db';
import { toIsoDateString } from '../common/utils/lifestyle';

type Client = PrismaTransactionClient;

function mealKey(meal: { date: Date; slot: string }): string {
  return `${toIsoDateString(meal.date)}:${meal.slot}`;
}

/**
 * Pasa Comidas del hogar de quien se une (`fromId`) al que lo recibe (`toId`), dentro de la transacción de la unión.
 * Los platos repetidos por nombre normalizado quedan con el del hogar que recibe y las comidas y sobras que apuntaban
 * al descartado pasan al que queda. Si dos comidas chocan en fecha + turno queda la del hogar que recibe (con la de
 * quien se une se van las sobras que dejó). Los ajustes del hogar que recibe no cambian.
 */
export async function mergeMealsIntoHousehold(tx: Client, fromId: string, toId: string): Promise<void> {
  const [targetDishes, ownDishes] = await Promise.all([
    tx.mealDish.findMany({ where: { householdId: toId }, select: { id: true, nameNormalized: true } }),
    tx.mealDish.findMany({ where: { householdId: fromId }, select: { id: true, nameNormalized: true } }),
  ]);
  const targetByName = new Map(targetDishes.map(dish => [dish.nameNormalized, dish.id]));
  const duplicates = ownDishes.flatMap(dish => {
    const targetId = targetByName.get(dish.nameNormalized);
    return targetId ? [{ id: dish.id, targetId }] : [];
  });
  if (duplicates.length > 0) {
    const sourceIds = duplicates.map(dish => dish.id);
    const targetIds = duplicates.map(dish => dish.targetId);
    await tx.$executeRaw`
      UPDATE "Meal" AS m
      SET "dishId" = d.target_id
      FROM unnest(${sourceIds}::text[], ${targetIds}::text[]) AS d(source_id, target_id)
      WHERE m."dishId" = d.source_id`;
    await tx.$executeRaw`
      UPDATE "MealLeftover" AS l
      SET "dishId" = d.target_id
      FROM unnest(${sourceIds}::text[], ${targetIds}::text[]) AS d(source_id, target_id)
      WHERE l."dishId" = d.source_id`;
    await tx.mealDish.deleteMany({ where: { id: { in: sourceIds } } });
  }
  await tx.mealDish.updateMany({ where: { householdId: fromId }, data: { householdId: toId } });

  const [targetMeals, ownMeals] = await Promise.all([
    tx.meal.findMany({ where: { householdId: toId }, select: { date: true, slot: true } }),
    tx.meal.findMany({ where: { householdId: fromId }, select: { id: true, date: true, slot: true } }),
  ]);
  const takenSlots = new Set(targetMeals.map(mealKey));
  const clashingIds = ownMeals.filter(meal => takenSlots.has(mealKey(meal))).map(meal => meal.id);
  await tx.meal.deleteMany({ where: { id: { in: clashingIds } } });
  await tx.meal.updateMany({ where: { householdId: fromId }, data: { householdId: toId } });
  await tx.mealLeftover.updateMany({ where: { householdId: fromId }, data: { householdId: toId } });
}

/**
 * Copia Comidas de `fromId` a un hogar nuevo (`toId`) al desvincularse: catálogo, historial, sobras y ajustes, con la
 * autoría intacta. Los platos se reapuntan por nombre normalizado y las comidas por fecha + turno, únicos en cada hogar.
 */
export async function copyMealsToHousehold(tx: Client, fromId: string, toId: string): Promise<void> {
  const dishes = await tx.mealDish.findMany({ where: { householdId: fromId } });
  const copiedDishes = await tx.mealDish.createManyAndReturn({
    data: dishes.map(({ id: _id, householdId: _householdId, ...rest }) => ({ ...rest, householdId: toId })),
    select: { id: true, nameNormalized: true },
  });
  const copiedDishByName = new Map(copiedDishes.map(dish => [dish.nameNormalized, dish.id]));
  const dishIdMap = new Map(dishes.map(dish => [dish.id, copiedDishByName.get(dish.nameNormalized) ?? null]));

  const meals = await tx.meal.findMany({ where: { householdId: fromId } });
  const copiedMeals = await tx.meal.createManyAndReturn({
    data: meals.map(({ id: _id, householdId: _householdId, dishId, ...rest }) => ({
      ...rest,
      householdId: toId,
      dishId: dishId ? (dishIdMap.get(dishId) ?? null) : null,
    })),
    select: { id: true, date: true, slot: true },
  });
  const copiedMealByKey = new Map(copiedMeals.map(meal => [mealKey(meal), meal.id]));
  const mealIdMap = new Map(meals.map(meal => [meal.id, copiedMealByKey.get(mealKey(meal)) ?? null]));

  const leftovers = await tx.mealLeftover.findMany({ where: { householdId: fromId } });
  await tx.mealLeftover.createMany({
    data: leftovers.flatMap(
      ({ id: _id, householdId: _householdId, dishId, sourceMealId, consumedByMealId, ...rest }) => {
        const newDishId = dishIdMap.get(dishId);
        const newSourceId = mealIdMap.get(sourceMealId);
        if (!newDishId || !newSourceId) return [];
        return [
          {
            ...rest,
            householdId: toId,
            dishId: newDishId,
            sourceMealId: newSourceId,
            consumedByMealId: consumedByMealId ? (mealIdMap.get(consumedByMealId) ?? null) : null,
          },
        ];
      }
    ),
  });

  const settings = await tx.mealSettings.findUnique({ where: { householdId: fromId } });
  if (settings) {
    await tx.mealSettings.create({ data: { householdId: toId, repeatWindowDays: settings.repeatWindowDays } });
  }
}
