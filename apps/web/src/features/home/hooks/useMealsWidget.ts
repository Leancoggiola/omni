import useSWR from 'swr';

import { buildQueryString, SWR_KEYS } from '@/shared/api';

import type { PaginatedResponse } from '@omni/shared/common';
import type { MealDay, MealLeftover } from '@omni/shared/meals';

/**
 * Datos del widget de Comidas: la primera página del historial (trae hoy y mañana) y las sobras pendientes. `home`
 * no puede importar `meals`, así que pide las mismas keys (la cache SWR es una sola). Revalida al enfocar.
 */
export function useMealsWidget() {
  const entries = useSWR<PaginatedResponse<MealDay>>(`${SWR_KEYS.meals.entries}${buildQueryString({ page: 1 })}`, {
    revalidateOnFocus: true,
  });
  const leftovers = useSWR<MealLeftover[]>(SWR_KEYS.meals.leftovers, { revalidateOnFocus: true });

  return {
    days: entries.data?.items,
    leftovers: leftovers.data,
    isLoading: entries.isLoading || leftovers.isLoading,
    error: entries.error ?? leftovers.error,
    mutate: () => Promise.all([entries.mutate(), leftovers.mutate()]),
  };
}
