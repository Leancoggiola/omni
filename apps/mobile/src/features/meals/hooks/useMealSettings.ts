import useSWR from 'swr';

import { API_KEYS } from '@/shared/api';

import type { MealSettings } from '@omni/shared/meals';

/** Ajustes del hogar: días sin repetir un plato y vencimiento (fijo) de las sobras. */
export function useMealSettings() {
  const { data, error, isLoading, mutate } = useSWR<MealSettings>(API_KEYS.meals.settings);

  return { settings: data, error, isLoading, mutate };
}
