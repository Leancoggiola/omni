import { MEAL_HISTORY_PAGE_DAYS } from '@omni/shared/meals';
import { useCallback } from 'react';
import useSWRInfinite from 'swr/infinite';

import { mealEntriesKey } from '../utils/mealKeys';

import type { PaginatedResponse } from '@omni/shared/common';
import type { MealDay } from '@omni/shared/meals';

type EntriesPage = PaginatedResponse<MealDay>;

/** Historial por días, de a `MEAL_HISTORY_PAGE_DAYS` (la API manda solo los días con comidas): `loadMore` es «Ver más». */
export function useMealHistory() {
  const getKey = useCallback((index: number, previous: EntriesPage | null) => {
    if (previous && index * MEAL_HISTORY_PAGE_DAYS >= previous.total) return null;
    return mealEntriesKey(index + 1);
  }, []);
  const { data, error, isLoading, size, setSize, mutate } = useSWRInfinite<EntriesPage>(getKey);

  const days = data?.flatMap(page => page.items);
  const hasMore = days !== undefined && days.length < (data?.[0]?.total ?? 0);
  const isLoadingMore = data !== undefined && size > data.length && !error;

  const loadMore = useCallback(() => {
    if (!hasMore || isLoadingMore || error) return;
    void setSize(current => current + 1);
  }, [hasMore, isLoadingMore, error, setSize]);

  return { days, hasMore, isLoading, isLoadingMore, error, loadMore, mutate };
}
