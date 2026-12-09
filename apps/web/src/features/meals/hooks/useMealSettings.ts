import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';

import { api, SWR_KEYS } from '@/shared/api';

import type { MealSettings, UpdateMealSettingsPayload } from '@omni/shared/meals';

/** Ajustes del hogar (días sin repetir y vencimiento fijo de las sobras). Guardar escribe la respuesta en la cache. */
export function useMealSettings() {
  const { data, isLoading, error, mutate } = useSWR<MealSettings>(SWR_KEYS.meals.settings);
  const { trigger: updateSettings, isMutating } = useSWRMutation(
    SWR_KEYS.meals.settings,
    (_url: string, { arg }: { arg: UpdateMealSettingsPayload }) => api.put<MealSettings>(SWR_KEYS.meals.settings, arg),
    { populateCache: true, revalidate: false }
  );

  return { settings: data, isLoading, error, mutate, updateSettings, isMutating };
}
