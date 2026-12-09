import { API_PATHS } from '../api/paths';
import { parseIsoDateString } from '../common/dates';
import { MEAL_FUTURE_DAYS, MEAL_PAST_DAYS } from './constants';

import type { MealDishEffort, MealDishSlot, MealSlot } from './constants';

export const MEAL_SLOT_LABELS: Record<MealSlot, string> = { LUNCH: 'Almuerzo', DINNER: 'Cena' };

export const MEAL_DISH_SLOT_LABELS: Record<MealDishSlot, string> = {
  LUNCH: 'Almuerzo',
  DINNER: 'Cena',
  BOTH: 'Almuerzo y cena',
};

export const MEAL_DISH_EFFORT_LABELS: Record<MealDishEffort, string> = { QUICK: 'Rápida', ELABORATE: 'Elaborada' };

const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'] as const;

const DAY_MS = 24 * 60 * 60 * 1000;

/** Conserva la virgulilla de la ñ y descarta cualquier otra marca diacrítica (tildes, diéresis). */
function keepEnye(mark: string, offset: number, text: string): string {
  return mark === '\u0303' && /[nN]/.test(text[offset - 1] ?? '') ? mark : '';
}

/**
 * Clave de un plato para detectar repetidos: sin espacios de más, sin mayúsculas y sin tildes («Guiso de Lentejas» y
 * «guiso de lentéjas» son el mismo plato), pero con ñ («año» no es «ano»). La usan la API (único por hogar) y los
 * clientes (aviso antes del POST).
 */
export function normalizeDishName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, keepEnye)
    .normalize('NFC')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

/** Suma (o resta, con `days` negativo) días a una fecha `YYYY-MM-DD`. */
export function addDaysToIsoDate(date: string, days: number): string {
  return new Date(parseIsoDateString(date).getTime() + days * DAY_MS).toISOString().slice(0, 10);
}

/** Días de calendario de `from` a `to` (negativo si `to` es anterior). */
export function daysBetweenIsoDates(from: string, to: string): number {
  return Math.round((parseIsoDateString(to).getTime() - parseIsoDateString(from).getTime()) / DAY_MS);
}

/** Una comida se puede cargar desde `MEAL_PAST_DAYS` días atrás hasta mañana; `today` es el día en `APP_TIMEZONE`. */
export function isMealDateInRange(date: string, today: string): boolean {
  const offset = daysBetweenIsoDates(today, date);
  return offset >= -MEAL_PAST_DAYS && offset <= MEAL_FUTURE_DAYS;
}

/** «hoy», «mañana», «ayer» o «el domingo 29/11», para armar frases como «la cena de hoy» o «la cena del domingo». */
export function formatMealDayLabel(date: string, today: string): string {
  const offset = daysBetweenIsoDates(today, date);
  if (offset === 0) return 'hoy';
  if (offset === 1) return 'mañana';
  if (offset === -1) return 'ayer';
  return `el ${formatMealDate(date)}`;
}

/** «lunes 30/11»: el día de la semana y la fecha, para los títulos de un día. */
export function formatMealDate(date: string): string {
  const day = parseIsoDateString(date);
  const dd = String(day.getUTCDate()).padStart(2, '0');
  const mm = String(day.getUTCMonth() + 1).padStart(2, '0');
  return `${WEEKDAYS[day.getUTCDay()]} ${dd}/${mm}`;
}

/** «La cena de hoy ya está registrada.» / «El almuerzo del lunes 30/11 ya está registrado.»: el 409 de un turno ocupado. */
export function mealSlotTakenMessage(date: string, slot: MealSlot, today: string): string {
  const label = formatMealDayLabel(date, today);
  const when = label.startsWith('el ') ? `del ${label.slice(3)}` : `de ${label}`;
  return slot === 'LUNCH' ? `El almuerzo ${when} ya está registrado.` : `La cena ${when} ya está registrada.`;
}

/** Todas las keys de Comidas: un write las invalida juntas. La usan web y mobile como filtro de `mutate`. */
export function isMealsKey(key: unknown): boolean {
  return typeof key === 'string' && key.startsWith(API_PATHS.meals.root);
}
