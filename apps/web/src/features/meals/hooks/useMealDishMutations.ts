import { useCallback } from 'react';

import { api, SWR_KEYS } from '@/shared/api';

import { useMealsRevalidate } from './useMealsRevalidate';

import type { CreateMealDishPayload, MealDish, UpdateMealDishPayload } from '@omni/shared/meals';

/** Alta (suelta o los típicos en bulk), edición, pausa y baja de platos. Cada una revalida las keys de Comidas. */
export function useMealDishMutations() {
  const revalidate = useMealsRevalidate();

  const run = useCallback(
    async <T>(request: () => Promise<T>) => {
      try {
        return await request();
      } finally {
        await revalidate();
      }
    },
    [revalidate]
  );

  const createDish = useCallback(
    (payload: CreateMealDishPayload) => run(() => api.post<MealDish>(SWR_KEYS.meals.dishes, payload)),
    [run]
  );

  const createDishesBulk = useCallback(
    (names: string[]) => run(() => api.post<MealDish[]>(SWR_KEYS.meals.dishesBulk, { names })),
    [run]
  );

  const updateDish = useCallback(
    (id: string, payload: UpdateMealDishPayload) => run(() => api.patch<MealDish>(SWR_KEYS.meals.dish(id), payload)),
    [run]
  );

  const setDishPaused = useCallback(
    (id: string, paused: boolean) =>
      run(() => api.post<MealDish>(paused ? SWR_KEYS.meals.dishPause(id) : SWR_KEYS.meals.dishUnpause(id))),
    [run]
  );

  const deleteDish = useCallback((id: string) => run(() => api.delete(SWR_KEYS.meals.dish(id))), [run]);

  return { createDish, createDishesBulk, updateDish, setDishPaused, deleteDish };
}
