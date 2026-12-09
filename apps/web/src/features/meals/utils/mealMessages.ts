import { formatMealName, formatRegisteredTitle, formatSlotNoun } from './mealFormat';

import type { Meal } from '@omni/shared/meals';

import { formatMealDayLabel } from '@omni/shared/meals';

/** Toast de una comida registrada: «Cena registrada: Milanesas con puré», «Salteaste la cena…». */
export function mealSavedMessage(meal: Meal): string {
  if (meal.kind === 'SKIPPED') {
    return `Salteaste ${formatSlotNoun(meal.slot)}. Si fue un error, borrala desde el historial.`;
  }
  const name = meal.kind === 'LEFTOVER' ? `Sobras de ${formatMealName(meal)}` : formatMealName(meal);
  return `${formatRegisteredTitle(meal.slot)}: ${name}${meal.isCheat ? ' · cheat meal' : ''}`;
}

/** Toast al marcar sobras: hasta cuándo se sugieren primero. */
export function leftoversMarkedMessage(meal: Meal, today: string): string {
  if (!meal.leftover) return 'Anotamos las sobras.';
  return `Anotamos las sobras. Te las sugerimos primero hasta ${formatMealDayLabel(meal.leftover.expiresOn, today)}.`;
}
