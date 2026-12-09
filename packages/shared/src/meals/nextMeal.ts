import { addDaysToIsoDate, formatMealDayLabel, MEAL_SLOT_LABELS } from './presentation';

import type { MealSlot } from './constants';

export const MEAL_DINNER_FROM_HOUR = 16;

export interface MealTurn {
  date: string;
  slot: MealSlot;
}

/** Turno que toca según la hora del dispositivo: almuerzo antes de `MEAL_DINNER_FROM_HOUR` (16 h), cena después. */
export function mealSlotForHour(hour: number): MealSlot {
  return hour < MEAL_DINNER_FROM_HOUR ? 'LUNCH' : 'DINNER';
}

/**
 * Próxima comida a decidir: el turno de la hora y, si ya está registrado, el siguiente (cena → almuerzo de mañana).
 * `taken` son los turnos ya registrados (alcanza con hoy y mañana: la primera página del historial). Con todo hasta la
 * cena de mañana registrado devuelve esa cena.
 */
export function nextOpenMeal(today: string, hour: number, taken: readonly MealTurn[]): MealTurn {
  const tomorrow = addDaysToIsoDate(today, 1);
  const turns: MealTurn[] = [
    { date: today, slot: 'LUNCH' },
    { date: today, slot: 'DINNER' },
    { date: tomorrow, slot: 'LUNCH' },
    { date: tomorrow, slot: 'DINNER' },
  ];
  const start = mealSlotForHour(hour) === 'LUNCH' ? 0 : 1;
  const isTaken = (turn: MealTurn) => taken.some(meal => meal.date === turn.date && meal.slot === turn.slot);
  return turns.slice(start).find(turn => !isTaken(turn)) ?? turns[turns.length - 1]!;
}

/** «Cena de hoy», «Almuerzo de mañana» o «Cena del domingo 29/11». */
export function formatMealTurn(turn: MealTurn, today: string): string {
  const label = formatMealDayLabel(turn.date, today);
  const when = label.startsWith('el ') ? `del ${label.slice(3)}` : `de ${label}`;
  return `${MEAL_SLOT_LABELS[turn.slot]} ${when}`;
}

/** «la cena de hoy» / «el almuerzo del domingo 29/11»: el turno con su artículo, para armar frases. */
export function formatMealTurnWithArticle(turn: MealTurn, today: string): string {
  return `${turn.slot === 'LUNCH' ? 'el' : 'la'} ${formatMealTurn(turn, today).toLowerCase()}`;
}

/** «Nunca», «Hoy», «Ayer» o «Hace 9 días»: cuánto hace que no comen un plato (`null` = nunca). */
export function formatDaysSince(days: number | null): string {
  if (days === null) return 'Nunca';
  if (days <= 0) return 'Hoy';
  if (days === 1) return 'Ayer';
  return `Hace ${days} días`;
}
