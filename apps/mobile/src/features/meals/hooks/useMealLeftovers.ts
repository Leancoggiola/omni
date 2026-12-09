import useSWR from 'swr';

import { API_KEYS } from '@/shared/api';

import type { MealLeftover } from '@omni/shared/meals';

/** Sobras pendientes del hogar, la que vence primero arriba. */
export function useMealLeftovers() {
  const { data, error, isLoading, mutate } = useSWR<MealLeftover[]>(API_KEYS.meals.leftovers);

  return { leftovers: data, error, isLoading, mutate };
}
