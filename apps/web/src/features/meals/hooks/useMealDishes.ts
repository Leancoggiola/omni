import useSWR from 'swr';

import { SWR_KEYS } from '@/shared/api';

import type { MealDish } from '@omni/shared/meals';

/**
 * Catálogo completo del hogar (activos y pausados, A-Z) en una sola key; los filtros y la búsqueda son del cliente.
 * Es compartido con la otra persona del hogar: revalida al enfocar la pestaña.
 */
export function useMealDishes() {
  const { data, isLoading, error, mutate } = useSWR<MealDish[]>(SWR_KEYS.meals.dishes, { revalidateOnFocus: true });

  return { dishes: data, isLoading, error, mutate };
}
