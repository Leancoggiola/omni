import { describe, expect, it } from 'vitest';

import {
  TYPICAL_DISHES,
  addDaysToIsoDate,
  createMealSchema,
  MEAL_DINNER_FROM_HOUR,
  formatDaysSince,
  formatMealDate,
  formatMealDayLabel,
  formatMealTurn,
  formatMealTurnWithArticle,
  isMealDateInRange,
  mealSlotForHour,
  nextOpenMeal,
  isMealsKey,
  mealContentSchema,
  mealSlotTakenMessage,
  mealSuggestionSchema,
  normalizeDishName,
  updateMealSettingsSchema,
} from '..';
import { API_PATHS } from '../../api/paths';

describe('normalizeDishName', () => {
  it('ignora mayúsculas, tildes y espacios de más', () => {
    expect(normalizeDishName('  Guiso de  Lentéjas ')).toBe('guiso de lentejas');
    expect(normalizeDishName('Albóndigas con arroz')).toBe(normalizeDishName('albondigas CON arroz'));
  });

  it('conserva la ñ', () => {
    expect(normalizeDishName('Ñoquis')).toBe('ñoquis');
    expect(normalizeDishName('Ñoquis')).not.toBe(normalizeDishName('Noquis'));
  });

  it('los 12 platos típicos son distintos entre sí', () => {
    expect(TYPICAL_DISHES).toHaveLength(12);
    expect(new Set(TYPICAL_DISHES.map(normalizeDishName)).size).toBe(12);
  });
});

describe('fechas de una comida', () => {
  const today = '2026-11-30';

  it('acepta desde 30 días atrás hasta mañana', () => {
    expect(isMealDateInRange(addDaysToIsoDate(today, -30), today)).toBe(true);
    expect(isMealDateInRange(addDaysToIsoDate(today, 1), today)).toBe(true);
    expect(isMealDateInRange(addDaysToIsoDate(today, -31), today)).toBe(false);
    expect(isMealDateInRange(addDaysToIsoDate(today, 2), today)).toBe(false);
  });

  it('nombra el día relativo o con el día de la semana', () => {
    expect(formatMealDayLabel(today, today)).toBe('hoy');
    expect(formatMealDayLabel('2026-12-01', today)).toBe('mañana');
    expect(formatMealDayLabel('2026-11-29', today)).toBe('ayer');
    expect(formatMealDayLabel('2026-11-27', today)).toBe('el viernes 27/11');
  });

  it('arma el mensaje del turno ocupado con el género del turno', () => {
    expect(mealSlotTakenMessage(today, 'DINNER', today)).toBe('La cena de hoy ya está registrada.');
    expect(mealSlotTakenMessage('2026-11-27', 'LUNCH', today)).toBe(
      'El almuerzo del viernes 27/11 ya está registrado.'
    );
  });
});

describe('schemas de comidas', () => {
  it('el exclude llega como ids separados por coma, sin repetidos ni vacíos', () => {
    const parsed = mealSuggestionSchema.parse({ date: '2026-11-30', slot: 'DINNER', exclude: 'a,b,,a' });
    expect(parsed.exclude).toEqual(['a', 'b']);
    expect(mealSuggestionSchema.parse({ date: '2026-11-30', slot: 'LUNCH' }).exclude).toEqual([]);
  });

  it('una comida de «otra cosa» lleva nombre y el cheat es opcional', () => {
    expect(createMealSchema.parse({ date: '2026-11-30', slot: 'LUNCH', kind: 'OTHER', name: 'Pizza' })).toEqual({
      date: '2026-11-30',
      slot: 'LUNCH',
      kind: 'OTHER',
      name: 'Pizza',
      isCheat: false,
    });
    expect(createMealSchema.safeParse({ date: '2026-11-30', slot: 'LUNCH', kind: 'OTHER' }).success).toBe(false);
  });

  it('reemplazar una comida no acepta fecha ni turno', () => {
    expect(mealContentSchema.safeParse({ kind: 'SKIPPED' }).success).toBe(true);
    expect(mealContentSchema.safeParse({ kind: 'SKIPPED', date: '2026-11-30' }).success).toBe(false);
  });

  it('la ventana de no repetir va de 1 a 14 días', () => {
    expect(updateMealSettingsSchema.safeParse({ repeatWindowDays: 1 }).success).toBe(true);
    expect(updateMealSettingsSchema.safeParse({ repeatWindowDays: 14 }).success).toBe(true);
    expect(updateMealSettingsSchema.safeParse({ repeatWindowDays: 0 }).success).toBe(false);
    expect(updateMealSettingsSchema.safeParse({ repeatWindowDays: 15 }).success).toBe(false);
  });
});

describe('isMealsKey', () => {
  it('reconoce todas las keys de Comidas y ninguna otra', () => {
    expect(isMealsKey(API_PATHS.meals.dishes)).toBe(true);
    expect(isMealsKey(`${API_PATHS.meals.suggestion}?slot=LUNCH`)).toBe(true);
    expect(isMealsKey(API_PATHS.pantry.products)).toBe(false);
    expect(isMealsKey(null)).toBe(false);
  });
});

describe('próxima comida', () => {
  const today = '2026-11-30';

  it('antes de las 16 h es el almuerzo y después la cena', () => {
    expect(mealSlotForHour(15)).toBe('LUNCH');
    expect(mealSlotForHour(MEAL_DINNER_FROM_HOUR)).toBe('DINNER');
  });

  it('salta los turnos ya registrados hasta el almuerzo de mañana', () => {
    expect(nextOpenMeal(today, 10, [])).toEqual({ date: today, slot: 'LUNCH' });
    expect(nextOpenMeal(today, 10, [{ date: today, slot: 'LUNCH' }])).toEqual({ date: today, slot: 'DINNER' });
    expect(nextOpenMeal(today, 20, [{ date: today, slot: 'DINNER' }])).toEqual({ date: '2026-12-01', slot: 'LUNCH' });
  });

  it('a la noche no vuelve al almuerzo de hoy aunque no esté registrado', () => {
    expect(nextOpenMeal(today, 20, [])).toEqual({ date: today, slot: 'DINNER' });
  });

  it('con todo registrado devuelve la cena de mañana', () => {
    const taken = [
      { date: today, slot: 'DINNER' as const },
      { date: '2026-12-01', slot: 'LUNCH' as const },
      { date: '2026-12-01', slot: 'DINNER' as const },
    ];
    expect(nextOpenMeal(today, 20, taken)).toEqual({ date: '2026-12-01', slot: 'DINNER' });
  });

  it('arma el nombre del turno con y sin artículo', () => {
    expect(formatMealTurn({ date: today, slot: 'DINNER' }, today)).toBe('Cena de hoy');
    expect(formatMealTurn({ date: '2026-12-01', slot: 'LUNCH' }, today)).toBe('Almuerzo de mañana');
    expect(formatMealTurn({ date: '2026-11-29', slot: 'DINNER' }, '2026-12-01')).toBe('Cena del domingo 29/11');
    expect(formatMealTurnWithArticle({ date: '2026-11-28', slot: 'LUNCH' }, today)).toBe(
      'el almuerzo del sábado 28/11'
    );
  });

  it('formatea el día y cuánto hace que no comen un plato', () => {
    expect(formatMealDate(today)).toBe('lunes 30/11');
    expect([null, 0, 1, 9].map(formatDaysSince)).toEqual(['Nunca', 'Hoy', 'Ayer', 'Hace 9 días']);
  });
});
