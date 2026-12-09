import { MEAL_SLOT_LABELS, normalizeDishName } from '@omni/shared/meals';

import { daysSinceEaten, fitsSlot } from './mealFormat';

import type { MealDish, MealLeftover, MealSlot, MealTurn } from '@omni/shared/meals';

const NEVER_EATEN = Number.MAX_SAFE_INTEGER;

export type DishChoiceSections = {
  leftovers: MealLeftover[];
  forSlot: MealDish[];
  otherSlot: MealDish[];
  otherSlotTitle: string;
};

/**
 * Opciones de «Elegir yo» para un turno: las sobras que se pueden comer ese día (de antes y sin vencer), los platos
 * activos aptos para el turno del que hace más que no comen al más reciente (los de la ventana de no repetir quedan
 * así al final) y, por último, los que son solo del otro turno. Los pausados no aparecen. `query` filtra por nombre
 * sin mayúsculas ni tildes.
 */
export function buildDishChoices(
  dishes: readonly MealDish[],
  leftovers: readonly MealLeftover[],
  turn: MealTurn,
  query: string
): DishChoiceSections {
  const key = normalizeDishName(query);
  const matches = (name: string) => key === '' || normalizeDishName(name).includes(key);
  const active = dishes.filter(dish => !dish.pausedAt && matches(dish.name));
  const otherSlot: MealSlot = turn.slot === 'LUNCH' ? 'DINNER' : 'LUNCH';
  const staleness = (dish: MealDish) => daysSinceEaten(dish, turn.date) ?? NEVER_EATEN;

  return {
    leftovers: leftovers.filter(
      leftover => leftover.cookedOn <= turn.date && leftover.expiresOn >= turn.date && matches(leftover.name)
    ),
    forSlot: active.filter(dish => fitsSlot(dish, turn.slot)).sort((a, b) => staleness(b) - staleness(a)),
    otherSlot: active.filter(dish => !fitsSlot(dish, turn.slot)),
    otherSlotTitle: `Solo ${MEAL_SLOT_LABELS[otherSlot].toLowerCase()}`,
  };
}
