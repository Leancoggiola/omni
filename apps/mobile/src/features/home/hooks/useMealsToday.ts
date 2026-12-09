import useSWR from 'swr';

import { API_KEYS, buildQueryString } from '@/shared/api';

import type { PaginatedResponse } from '@omni/shared/common';
import type { MealDay, MealLeftover } from '@omni/shared/meals';

/**
 * Datos del widget de Comidas: la primera página del historial (hoy y mañana; la misma key que usa la pantalla de
 * Comidas, así comparten caché) y las sobras pendientes. Revalida al volver a primer plano como toda lista.
 */
export function useMealsToday() {
  const entries = useSWR<PaginatedResponse<MealDay>>(`${API_KEYS.meals.entries}${buildQueryString({ page: 1 })}`);
  const leftovers = useSWR<MealLeftover[]>(API_KEYS.meals.leftovers);

  return {
    meals: entries.data?.items.flatMap(day => day.meals),
    leftovers: leftovers.data ?? [],
    isLoading: entries.isLoading,
    error: entries.error,
    retry: () => Promise.all([entries.mutate(), leftovers.mutate()]),
  };
}
