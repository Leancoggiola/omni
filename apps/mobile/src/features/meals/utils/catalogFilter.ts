import { normalizeDishName } from '@omni/shared/meals';

import { fitsSlot } from './mealFormat';

import type { MealDish } from '@omni/shared/meals';

export type CatalogFilter = 'ALL' | 'LUNCH' | 'DINNER' | 'PAUSED';

/** Si el plato entra en el filtro: Todos, los activos de un turno (o de los dos) o los pausados. */
function matchesFilter(dish: MealDish, filter: CatalogFilter): boolean {
  if (filter === 'ALL') return true;
  if (filter === 'PAUSED') return Boolean(dish.pausedAt);
  return !dish.pausedAt && fitsSlot(dish, filter);
}

/** Cuántos platos hay en cada filtro, para los chips («Almuerzo · 6»). */
export function countCatalogFilters(dishes: readonly MealDish[]): Record<CatalogFilter, number> {
  const count = (filter: CatalogFilter) => dishes.filter(dish => matchesFilter(dish, filter)).length;
  return { ALL: count('ALL'), LUNCH: count('LUNCH'), DINNER: count('DINNER'), PAUSED: count('PAUSED') };
}

/** Platos del filtro cuyo nombre contiene `query`, sin mayúsculas ni tildes; mantiene el orden A-Z de la API. */
export function filterCatalog(dishes: readonly MealDish[], filter: CatalogFilter, query: string): MealDish[] {
  const key = normalizeDishName(query);
  return dishes.filter(
    dish => matchesFilter(dish, filter) && (key === '' || normalizeDishName(dish.name).includes(key))
  );
}
