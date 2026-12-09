import type { Meal, MealSlot, MealTarget } from '@omni/shared/meals';

import { parseIsoDateString } from '@omni/shared/common';
import { daysBetweenIsoDates, formatMealDayLabel, MEAL_SLOT_LABELS } from '@omni/shared/meals';

const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'] as const;

/** «lunes 30/11». */
export function formatWeekdayDate(date: string): string {
  const day = parseIsoDateString(date);
  const dd = String(day.getUTCDate()).padStart(2, '0');
  const mm = String(day.getUTCMonth() + 1).padStart(2, '0');
  return `${WEEKDAYS[day.getUTCDay()]} ${dd}/${mm}`;
}

/** Primera letra en mayúscula. */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Encabezado de un día del historial: «Hoy · lunes 30/11», «Mañana · martes 1/12» o «Domingo 29/11». */
export function formatHistoryDay(date: string, today: string): string {
  const offset = daysBetweenIsoDates(today, date);
  if (offset === 0) return `Hoy · ${formatWeekdayDate(date)}`;
  if (offset === 1) return `Mañana · ${formatWeekdayDate(date)}`;
  return capitalize(formatWeekdayDate(date));
}

/** «la cena de hoy», «el almuerzo de mañana», «la cena del domingo 29/11». */
export function formatSlotPhrase(date: string, slot: MealSlot, today: string): string {
  const label = formatMealDayLabel(date, today);
  const when = label.startsWith('el ') ? `del ${label.slice(3)}` : `de ${label}`;
  return `${slot === 'LUNCH' ? 'el almuerzo' : 'la cena'} ${when}`;
}

/** «Cena de hoy», «Almuerzo de mañana»: el título del turno. */
export function formatTargetTitle(target: MealTarget, today: string): string {
  return capitalize(formatSlotPhrase(target.date, target.slot, today).replace(/^(el|la) /, ''));
}

/** «Cena registrada» / «Almuerzo registrado». */
export function formatRegisteredTitle(slot: MealSlot): string {
  return slot === 'LUNCH' ? 'Almuerzo registrado' : 'Cena registrada';
}

/** «la cena» / «el almuerzo» en minúscula, para «Saltear la cena». */
export function formatSlotNoun(slot: MealSlot): string {
  return `${slot === 'LUNCH' ? 'el' : 'la'} ${MEAL_SLOT_LABELS[slot].toLowerCase()}`;
}

/** Días desde la última vez: «Hoy», «Ayer», «Hace 9 días» o «Nunca». */
export function formatDaysAgo(days: number | null): string {
  if (days === null) return 'Nunca';
  if (days <= 0) return 'Hoy';
  if (days === 1) return 'Ayer';
  return `Hace ${days} días`;
}

/** Días desde `lastEatenOn` hasta hoy, o `null` si nunca se comió. */
export function daysSince(lastEatenOn: string | null, today: string): number | null {
  return lastEatenOn ? Math.max(0, daysBetweenIsoDates(lastEatenOn, today)) : null;
}

/** Qué se ve de una comida: su nombre o «Salteada». */
export function formatMealName(meal: Pick<Meal, 'kind' | 'name'>): string {
  if (meal.kind === 'SKIPPED') return 'Salteada';
  return meal.name ?? 'Sin nombre';
}

/** Una comida es del catálogo (o de sus sobras) y por eso puede dejar sobras. */
export function canLeaveLeftovers(meal: Pick<Meal, 'kind' | 'dishId'>): boolean {
  return (meal.kind === 'DISH' || meal.kind === 'LEFTOVER') && meal.dishId !== null;
}
