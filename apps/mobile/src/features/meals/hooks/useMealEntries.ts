import useSWR from 'swr';

import { mealEntriesKey } from '../utils/mealKeys';

import type { PaginatedResponse } from '@omni/shared/common';
import type { MealDay } from '@omni/shared/meals';

/** Primera página del historial: alcanza para saber qué se registró hoy y mañana. */
export function useMealEntries() {
  const { data, error, isLoading, mutate } = useSWR<PaginatedResponse<MealDay>>(mealEntriesKey(1));

  return { days: data?.items, error, isLoading, mutate };
}
