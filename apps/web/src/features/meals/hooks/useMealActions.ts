import { useCallback, useState } from 'react';

import { ApiError } from '@/shared/api';
import { confirm, getErrorMessage, notifyError, notifySuccess } from '@/shared/ui';

import { formatMealName, formatSlotNoun, formatSlotPhrase } from '../utils/mealFormat';
import { leftoversMarkedMessage, mealSavedMessage } from '../utils/mealMessages';
import { useMealEntryMutations } from './useMealEntryMutations';

import type { CreateMealPayload, Meal, MealContentPayload, MealTarget } from '@omni/shared/meals';

/** Un error de red (sin respuesta de la API): `fetch` lanzó o venció el tope de espera. */
function isNetworkError(err: unknown): boolean {
  return !(err instanceof ApiError) || err.status === 0;
}

/**
 * Registrar (o reemplazar, si el turno ya tiene comida), borrar y marcar sobras, con los mensajes del canvas. Un 409
 * (la otra persona registró antes) queda en `conflict` para el banner y la pantalla se revalida; sin red avisa con un
 * toast y no toca lo que está a la vista, para poder reintentar. Devuelve la comida, `'conflict'` o `null`.
 */
export function useMealActions(today: string) {
  const { createMeal, replaceMeal, deleteMeal, setLeftovers } = useMealEntryMutations();
  const [saving, setSaving] = useState(false);
  const [conflict, setConflict] = useState<string | null>(null);

  const register = useCallback(
    async (target: MealTarget, content: MealContentPayload, existing?: Meal): Promise<Meal | 'conflict' | null> => {
      if (saving) return null;
      setSaving(true);
      setConflict(null);
      try {
        const meal = existing
          ? await replaceMeal(existing.id, content)
          : await createMeal({ ...target, ...content } as CreateMealPayload);
        notifySuccess(mealSavedMessage(meal));
        return meal;
      } catch (err) {
        const fallback = `No pudimos registrar ${formatSlotNoun(target.slot)}`;
        if (err instanceof ApiError && err.status === 409) {
          setConflict(err.message);
          return 'conflict';
        }
        if (isNetworkError(err)) notifyError(`${fallback}. Revisá tu conexión y probá de nuevo.`);
        else notifyError(getErrorMessage(err, fallback));
        return null;
      } finally {
        setSaving(false);
      }
    },
    [createMeal, replaceMeal, saving]
  );

  const removeMeal = useCallback(
    async (meal: Meal): Promise<boolean> => {
      if (saving) return false;
      const phrase = formatSlotPhrase(meal.date, meal.slot, today);
      const subject = meal.kind === 'SKIPPED' ? 'El turno salteado' : formatMealName(meal);
      const confirmed = await confirm({
        title: `¿Borrar ${phrase}?`,
        description: `${subject} sale del historial y se puede volver a sugerir. Las sobras pendientes de esa comida también se borran.`,
        confirmLabel: 'Borrar comida',
      });
      if (!confirmed) return false;
      setSaving(true);
      try {
        await deleteMeal(meal.id);
        notifySuccess(`Comida borrada: ${phrase.charAt(0).toUpperCase()}${phrase.slice(1)}`);
        return true;
      } catch (err) {
        notifyError(getErrorMessage(err, 'No se pudo borrar la comida'));
        return false;
      } finally {
        setSaving(false);
      }
    },
    [deleteMeal, saving, today]
  );

  const toggleLeftovers = useCallback(
    async (meal: Meal, left: boolean) => {
      if (saving) return;
      setSaving(true);
      try {
        const updated = await setLeftovers(meal.id, left);
        notifySuccess(left ? leftoversMarkedMessage(updated, today) : 'Ya no quedan sobras');
      } catch (err) {
        notifyError(getErrorMessage(err, 'No se pudieron actualizar las sobras'));
      } finally {
        setSaving(false);
      }
    },
    [saving, setLeftovers, today]
  );

  return { register, removeMeal, toggleLeftovers, saving, conflict, clearConflict: () => setConflict(null) };
}
