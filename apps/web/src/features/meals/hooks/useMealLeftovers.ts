import useSWR from 'swr';

import { SWR_KEYS } from '@/shared/api';

import type { MealLeftover } from '@omni/shared/meals';

/** Sobras pendientes del hogar, la que vence primero arriba. Revalida al enfocar. */
export function useMealLeftovers() {
  const { data, isLoading, error, mutate } = useSWR<MealLeftover[]>(SWR_KEYS.meals.leftovers, {
    revalidateOnFocus: true,
  });

  return { leftovers: data, isLoading, error, mutate };
}
