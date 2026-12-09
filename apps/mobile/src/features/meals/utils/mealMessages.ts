import { formatMealTurnWithArticle, MEAL_SLOT_LABELS } from '@omni/shared/meals';

import type { MealSlot, MealTurn } from '@omni/shared/meals';

/** «Cena registrada» / «Almuerzo registrado». */
export function mealRegisteredTitle(slot: MealSlot): string {
  return slot === 'LUNCH' ? `${MEAL_SLOT_LABELS.LUNCH} registrado` : `${MEAL_SLOT_LABELS.DINNER} registrada`;
}

/** Aviso de un turno registrado o cambiado: «Cena registrada: Milanesas con puré». */
export function mealSavedMessage(slot: MealSlot, detail: string): string {
  return `${mealRegisteredTitle(slot)}: ${detail}`;
}

/** Aviso de saltear un turno, con cómo deshacerlo. */
export function mealSkippedMessage(slot: MealSlot): string {
  return slot === 'LUNCH'
    ? 'Salteaste el almuerzo. Si fue un error, borralo desde el historial.'
    : 'Salteaste la cena. Si fue un error, borrala desde el historial.';
}

/** Fallback de red al registrar: «No pudimos registrar la cena. Revisá tu conexión y probá de nuevo.» */
export function mealSaveFailedMessage(slot: MealSlot): string {
  return `No pudimos registrar ${slot === 'LUNCH' ? 'el almuerzo' : 'la cena'}. Revisá tu conexión y probá de nuevo.`;
}

/** Ayuda bajo el 409 de un turno ya registrado al cargar una comida pasada. */
export function mealTakenHelp(slot: MealSlot): string {
  return slot === 'LUNCH'
    ? 'Cambialo desde el historial si querés corregirlo.'
    : 'Cambiala desde el historial si querés corregirla.';
}

export const TODAY_CONFLICT_HELP = 'La cargaron desde otro dispositivo. Si querés otra cosa, tocá Cambiar.';

/** Título del `confirm()` de borrar una comida: «¿Borrar la cena del domingo 29/11?». */
export function deleteMealTitle(turn: MealTurn, today: string): string {
  return `¿Borrar ${formatMealTurnWithArticle(turn, today)}?`;
}
