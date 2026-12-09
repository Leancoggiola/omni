import type { Meal, MealDay, MealSlot } from '@omni/shared/meals';

/** La comida de un día y turno, si está registrada. */
export function findMeal(days: readonly MealDay[] | undefined, date: string, slot: MealSlot): Meal | undefined {
  return days?.find(day => day.date === date)?.meals.find(meal => meal.slot === slot);
}

/** Todas las comidas de los días traídos, para calcular la próxima comida. */
export function flattenMeals(days: readonly MealDay[] | undefined): Meal[] {
  return days?.flatMap(day => day.meals) ?? [];
}

/**
 * Los días del historial en orden, del más nuevo al más viejo, sin repetir. Hoy entra siempre (aunque no tenga nada),
 * para poder cargar lo que falta; mañana solo si ya tiene algo.
 */
export function historyDays(pages: readonly (readonly MealDay[])[], today: string | null): MealDay[] {
  const byDate = new Map<string, MealDay>();
  for (const page of pages) for (const day of page) byDate.set(day.date, day);
  if (today && !byDate.has(today)) byDate.set(today, { date: today, meals: [] });
  return [...byDate.values()].sort((a, b) => b.date.localeCompare(a.date));
}
