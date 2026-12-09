import useSWR from 'swr';

import { API_KEYS } from '@/shared/api';

import type { MealDish } from '@omni/shared/meals';

/** Catálogo completo del hogar (activos y pausados), A-Z. Los filtros y la búsqueda se aplican en el cliente. */
export function useMealDishes() {
  const { data, error, isLoading, mutate } = useSWR<MealDish[]>(API_KEYS.meals.dishes);

  return { dishes: data, error, isLoading, mutate };
}
