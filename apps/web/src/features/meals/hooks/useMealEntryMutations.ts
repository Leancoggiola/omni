import { useCallback } from 'react';

import { api, SWR_KEYS } from '@/shared/api';

import { useMealsRevalidate } from './useMealsRevalidate';

import type { CreateMealPayload, Meal, MealContentPayload } from '@omni/shared/meals';

/**
 * Registrar, reemplazar y borrar comidas, y marcar o desmarcar sus sobras. Cada una revalida las keys de Comidas,
 * también cuando falla (el 409 de un turno ya registrado trae lo que cargó la otra persona).
 */
export function useMealEntryMutations() {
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

  const createMeal = useCallback(
    (payload: CreateMealPayload) => run(() => api.post<Meal>(SWR_KEYS.meals.entries, payload)),
    [run]
  );

  const replaceMeal = useCallback(
    (id: string, payload: MealContentPayload) => run(() => api.put<Meal>(SWR_KEYS.meals.entry(id), payload)),
    [run]
  );

  const deleteMeal = useCallback((id: string) => run(() => api.delete(SWR_KEYS.meals.entry(id))), [run]);

  const setLeftovers = useCallback(
    (id: string, left: boolean) =>
      run(() =>
        left ? api.post<Meal>(SWR_KEYS.meals.entryLeftovers(id)) : api.delete<Meal>(SWR_KEYS.meals.entryLeftovers(id))
      ),
    [run]
  );

  return { createMeal, replaceMeal, deleteMeal, setLeftovers };
}
