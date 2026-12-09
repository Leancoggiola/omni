import { isMealsKey } from '@omni/shared/meals';
import { useCallback, useMemo } from 'react';
import { useSWRConfig } from 'swr';

import { api, API_KEYS } from '@/shared/api';

import { mealHistoryPagesKey } from '../utils/mealKeys';

import type {
  CreateMealDishPayload,
  CreateMealPayload,
  Meal,
  MealContentPayload,
  MealDish,
  MealSettings,
  UpdateMealDishPayload,
} from '@omni/shared/meals';

/**
 * Escrituras de Comidas. Ninguna escribe en la caché: cada una, salga bien o mal (un 409 tiene que mostrar lo que cargó la otra persona), revalida todas las keys de Comidas (`isMealsKey`) y las
 * páginas del historial (`useSWRInfinite`, que el filtro no recorre), porque registrar una comida cambia el catálogo
 * («Última vez»), las sobras y el historial a la vez. Todas tiran si la API responde error (409 del turno ocupado,
 * nombre repetido, sobras que ya no están; 404 si la otra persona lo borró); el mensaje viene de la API.
 */
export function useMealsMutations() {
  const { mutate } = useSWRConfig();

  const revalidate = useCallback(
    () =>
      Promise.all([mutate(isMealsKey).catch(() => undefined), mutate(mealHistoryPagesKey()).catch(() => undefined)]),
    [mutate]
  );

  const write = useCallback(
    async <T>(request: Promise<T>): Promise<T> => {
      try {
        return await request;
      } finally {
        await revalidate();
      }
    },
    [revalidate]
  );

  return useMemo(
    () => ({
      revalidate,
      createDish: (payload: CreateMealDishPayload) => write(api.post<MealDish>(API_KEYS.meals.dishes, payload)),
      createDishesBulk: (names: string[]) => write(api.post<MealDish[]>(API_KEYS.meals.dishesBulk, { names })),
      updateDish: (dishId: string, payload: UpdateMealDishPayload) =>
        write(api.patch<MealDish>(API_KEYS.meals.dish(dishId), payload)),
      pauseDish: (dishId: string) => write(api.post<MealDish>(API_KEYS.meals.dishPause(dishId))),
      unpauseDish: (dishId: string) => write(api.post<MealDish>(API_KEYS.meals.dishUnpause(dishId))),
      deleteDish: (dishId: string) => write(api.delete(API_KEYS.meals.dish(dishId))),
      createMeal: (payload: CreateMealPayload) => write(api.post<Meal>(API_KEYS.meals.entries, payload)),
      replaceMeal: (mealId: string, payload: MealContentPayload) =>
        write(api.put<Meal>(API_KEYS.meals.entry(mealId), payload)),
      deleteMeal: (mealId: string) => write(api.delete(API_KEYS.meals.entry(mealId))),
      markLeftovers: (mealId: string) => write(api.post<Meal>(API_KEYS.meals.entryLeftovers(mealId))),
      unmarkLeftovers: (mealId: string) => write(api.delete<Meal>(API_KEYS.meals.entryLeftovers(mealId))),
      updateSettings: (repeatWindowDays: number) =>
        write(api.put<MealSettings>(API_KEYS.meals.settings, { repeatWindowDays })),
    }),
    [revalidate, write]
  );
}
