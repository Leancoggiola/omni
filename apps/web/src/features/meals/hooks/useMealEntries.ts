import useSWR from 'swr';

import { buildQueryString, SWR_KEYS } from '@/shared/api';

import type { PaginatedResponse } from '@omni/shared/common';
import type { MealDay } from '@omni/shared/meals';

/**
 * Una página del historial (10 días con comidas, el más nuevo primero). La página 1 también alimenta Hoy: trae hoy,
 * ayer y mañana si tienen algo. Revalida al enfocar, porque la otra persona del hogar puede registrar mientras tanto.
 */
export function useMealEntries(page = 1) {
  const key = `${SWR_KEYS.meals.entries}${buildQueryString({ page })}`;
  const { data, isLoading, error, mutate } = useSWR<PaginatedResponse<MealDay>>(key, { revalidateOnFocus: true });

  return { days: data?.items, total: data?.total, isLoading, error, mutate };
}
