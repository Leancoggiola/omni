import {
  daysBetweenIsoDates,
  formatMealDate,
  formatMealDayLabel,
  MEAL_DISH_EFFORT_LABELS,
  MEAL_DISH_SLOT_LABELS,
  normalizeDishName,
} from '@omni/shared/meals';

import type { BadgeColor } from '@/shared/ui';
import type { Meal, MealDish, MealSlot } from '@omni/shared/meals';

export type MealBadge = { label: string; color: BadgeColor };

/** Primera letra en mayúscula («lunes 30/11» → «Lunes 30/11»). */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** «Almuerzo y cena · Rápida»: turno del plato y, si lo tiene, el esfuerzo. */
export function formatDishMeta(dish: MealDish): string {
  const slot = MEAL_DISH_SLOT_LABELS[dish.slot];
  return dish.effort ? `${slot} · ${MEAL_DISH_EFFORT_LABELS[dish.effort]}` : slot;
}

/** Días desde la última vez que comieron el plato hasta `today` (`null` si nunca; una comida de mañana cuenta como hoy). */
export function daysSinceEaten(dish: MealDish, today: string): number | null {
  return dish.lastEatenOn ? Math.max(0, daysBetweenIsoDates(dish.lastEatenOn, today)) : null;
}

/** El plato entra en el sorteo de `slot`: el mismo turno o los dos. */
export function fitsSlot(dish: MealDish, slot: MealSlot): boolean {
  return dish.slot === slot || dish.slot === 'BOTH';
}

/** Hay otro plato con el mismo nombre normalizado (sin mayúsculas ni tildes): el 409 antes del request. */
export function isDuplicateDishName(dishes: readonly MealDish[], name: string, exceptId?: string): boolean {
  const key = normalizeDishName(name);
  return dishes.some(dish => dish.id !== exceptId && normalizeDishName(dish.name) === key);
}

/** Lo que se ve de una comida: el nombre guardado o «Salteada». */
export function mealDisplayName(meal: Meal): string {
  return meal.kind === 'SKIPPED' ? 'Salteada' : (meal.name ?? 'Sin nombre');
}

/** Badges de una fila del historial: De sobras, Dejó sobras, Cheat meal, Salteada y Fuera del catálogo. */
export function mealBadges(meal: Meal): MealBadge[] {
  const badges: MealBadge[] = [];
  if (meal.kind === 'LEFTOVER') badges.push({ label: 'De sobras', color: 'primary' });
  if (meal.leftover) badges.push({ label: 'Dejó sobras', color: 'accent' });
  if (meal.isCheat) badges.push({ label: 'Cheat meal', color: 'destructive' });
  if (meal.kind === 'SKIPPED') badges.push({ label: 'Salteada', color: 'dimmed' });
  if (meal.kind === 'OTHER') badges.push({ label: 'Fuera del catálogo', color: 'dimmed' });
  return badges;
}

/** Título de un día del historial: «Hoy · lunes 30/11», «Mañana · martes 01/12» o «Domingo 29/11». */
export function formatHistoryDay(date: string, today: string): string {
  const offset = daysBetweenIsoDates(today, date);
  if (offset === 0) return `Hoy · ${formatMealDate(date)}`;
  if (offset === 1) return `Mañana · ${formatMealDate(date)}`;
  return capitalize(formatMealDate(date));
}

/** «vencen mañana» / «vencen el miércoles 02/12». */
export function formatLeftoverExpiry(expiresOn: string, today: string): string {
  return `vencen ${formatMealDayLabel(expiresOn, today)}`;
}

/** «de ayer» / «del domingo 29/11»: de cuándo son unas sobras. */
export function formatCookedOn(cookedOn: string, today: string): string {
  const label = formatMealDayLabel(cookedOn, today);
  return label.startsWith('el ') ? `del ${label.slice(3)}` : `de ${label}`;
}
