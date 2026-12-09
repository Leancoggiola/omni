import { formatMealTurn } from '@omni/shared/meals';
import { ArrowsClockwiseIcon, PencilSimpleIcon, TrashIcon } from 'phosphor-react-native';
import { useCallback } from 'react';

import { actionSheet } from '@/shared/ui';

import type { OpenMealsSheet } from '../utils/mealsSheet';
import type { useMealsActions } from './useMealsActions';
import type { Meal } from '@omni/shared/meals';

type MealMenuAction = 'edit' | 'leftovers' | 'delete';

/**
 * Acciones de una comida registrada (`actionSheet()`): «Cambiar lo que comieron» (la hoja con fecha y turno fijos),
 * «Quedaron sobras» / «Ya no quedan sobras» si tiene plato y esas sobras no se comieron, y «Borrar» con `confirm()`.
 */
export function useMealMenu(today: string, actions: ReturnType<typeof useMealsActions>, openSheet: OpenMealsSheet) {
  return useCallback(
    async (meal: Meal) => {
      const canLeaveLeftovers = Boolean(meal.dishId) && (meal.kind === 'DISH' || meal.kind === 'LEFTOVER');
      const leftoverOption =
        canLeaveLeftovers && !meal.leftover?.consumed
          ? [
              {
                value: 'leftovers' as const,
                label: meal.leftover ? 'Ya no quedan sobras' : 'Quedaron sobras',
                icon: ArrowsClockwiseIcon,
              },
            ]
          : [];
      const choice = await actionSheet<MealMenuAction>({
        title: formatMealTurn(meal, today),
        options: [
          { value: 'edit', label: 'Cambiar lo que comieron', icon: PencilSimpleIcon },
          ...leftoverOption,
          { value: 'delete', label: 'Borrar', icon: TrashIcon, destructive: true },
        ],
      });
      if (choice === 'edit') openSheet({ kind: 'meal', meal });
      if (choice === 'leftovers') await actions.setLeftovers(meal, !meal.leftover);
      if (choice === 'delete') await actions.deleteMeal(meal);
    },
    [today, actions, openSheet]
  );
}
