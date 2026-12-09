import { formatMealDayLabel, formatMealTurn } from '@omni/shared/meals';
import { useCallback } from 'react';

import { confirm, getErrorMessage, notifyError, notifySuccess } from '@/shared/ui';

import { mealDisplayName } from '../utils/mealFormat';
import { deleteMealTitle, mealSaveFailedMessage } from '../utils/mealMessages';
import { isNotFound, toSubmitError } from '../utils/mealsSubmit';
import { useMealsMutations } from './useMealsMutations';

import type { MealsSubmitResult } from '../utils/mealsSubmit';
import type { Meal, MealContentPayload, MealDish, MealTurn } from '@omni/shared/meals';

/**
 * Flujos de escritura de Comidas que comparten Hoy, el catálogo y el historial: registrar o reemplazar un turno
 * (`saveMeal` devuelve el resultado para que quien llama decida si va a un banner, una hoja o un toast), borrar una
 * comida o un plato con `confirm()`, las sobras y pausar o reactivar un plato. Los que avisan solos usan toasts.
 */
export function useMealsActions(today: string) {
  const mutations = useMealsMutations();

  const saveMeal = useCallback(
    async (
      turn: MealTurn,
      content: MealContentPayload,
      replacing: Meal | null,
      conflictHelp?: string
    ): Promise<MealsSubmitResult & { meal?: Meal }> => {
      try {
        const meal = replacing
          ? await mutations.replaceMeal(replacing.id, content)
          : await mutations.createMeal({ ...turn, ...content });
        return { status: 'done', meal };
      } catch (err) {
        return toSubmitError(err, mealSaveFailedMessage(turn.slot), conflictHelp);
      }
    },
    [mutations]
  );

  const deleteMeal = useCallback(
    async (meal: Meal) => {
      const description =
        meal.kind === 'SKIPPED'
          ? 'El turno sale del historial y queda sin registrar.'
          : `${mealDisplayName(meal)} sale del historial y se puede volver a sugerir. Las sobras pendientes de esa comida también se borran.`;
      const confirmed = await confirm({
        title: deleteMealTitle(meal, today),
        description,
        confirmLabel: 'Borrar comida',
      });
      if (!confirmed) return false;
      try {
        await mutations.deleteMeal(meal.id);
        notifySuccess(`Comida borrada: ${formatMealTurn(meal, today)}`);
        return true;
      } catch (err) {
        notifyError(getErrorMessage(err, 'No pudimos borrar la comida. Revisá tu conexión y probá de nuevo.'));
        return false;
      }
    },
    [mutations, today]
  );

  const setLeftovers = useCallback(
    async (meal: Meal, on: boolean) => {
      try {
        const updated = on ? await mutations.markLeftovers(meal.id) : await mutations.unmarkLeftovers(meal.id);
        notifySuccess(
          on && updated.leftover
            ? `Anotamos las sobras. Te las sugerimos primero hasta ${formatMealDayLabel(updated.leftover.expiresOn, today)}.`
            : 'Ya no quedan sobras'
        );
      } catch (err) {
        notifyError(getErrorMessage(err, 'No pudimos guardar las sobras. Revisá tu conexión y probá de nuevo.'));
      }
    },
    [mutations, today]
  );

  const setDishPaused = useCallback(
    async (dish: MealDish, paused: boolean) => {
      try {
        if (paused) await mutations.pauseDish(dish.id);
        else await mutations.unpauseDish(dish.id);
        notifySuccess(paused ? `Plato pausado: ${dish.name} no se va a sugerir.` : `Plato reactivado: ${dish.name}`);
      } catch (err) {
        notifyError(
          isNotFound(err)
            ? 'Ese plato ya no existe. Lo borraron desde otro dispositivo.'
            : getErrorMessage(err, 'No pudimos guardar el plato. Revisá tu conexión y probá de nuevo.')
        );
      }
    },
    [mutations]
  );

  const deleteDish = useCallback(
    async (dish: MealDish) => {
      const confirmed = await confirm({
        title: `¿Borrar ${dish.name}?`,
        description: 'Sale del catálogo y no se sugiere más. Las comidas del historial lo siguen mostrando.',
        confirmLabel: 'Borrar plato',
      });
      if (!confirmed) return;
      try {
        await mutations.deleteDish(dish.id);
        notifySuccess(`Plato borrado: ${dish.name}`);
      } catch (err) {
        notifyError(
          isNotFound(err)
            ? 'Ese plato ya no existe. Lo borraron desde otro dispositivo.'
            : getErrorMessage(err, 'No pudimos borrar el plato. Revisá tu conexión y probá de nuevo.')
        );
      }
    },
    [mutations]
  );

  return { ...mutations, saveMeal, deleteMeal, setLeftovers, setDishPaused, deleteDish };
}
