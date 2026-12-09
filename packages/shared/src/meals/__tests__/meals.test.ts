import { describe, expect, it } from 'vitest';

import {
  TYPICAL_DISHES,
  addDaysToIsoDate,
  createMealSchema,
  formatMealDayLabel,
  isMealDateInRange,
  isMealsKey,
  mealContentSchema,
  mealSlotTakenMessage,
  mealSuggestionSchema,
  nextMealTarget,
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

describe('nextMealTarget', () => {
  const today = '2026-11-30';

  it('antes de las 16 es el almuerzo de hoy y después la cena', () => {
    expect(nextMealTarget([], today, 12)).toEqual({ date: today, slot: 'LUNCH' });
    expect(nextMealTarget([], today, 16)).toEqual({ date: today, slot: 'DINNER' });
  });

  it('si el turno ya está registrado pasa al siguiente', () => {
    expect(nextMealTarget([{ date: today, slot: 'LUNCH' }], today, 12)).toEqual({ date: today, slot: 'DINNER' });
    expect(nextMealTarget([{ date: today, slot: 'DINNER' }], today, 20)).toEqual({ date: '2026-12-01', slot: 'LUNCH' });
  });

  it('con todo registrado hasta mañana devuelve la cena de mañana', () => {
    const meals = [
      { date: today, slot: 'DINNER' as const },
      { date: '2026-12-01', slot: 'LUNCH' as const },
      { date: '2026-12-01', slot: 'DINNER' as const },
    ];
    expect(nextMealTarget(meals, today, 21)).toEqual({ date: '2026-12-01', slot: 'DINNER' });
  });
});
