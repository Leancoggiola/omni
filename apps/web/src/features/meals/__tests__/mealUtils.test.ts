import { describe, expect, it } from 'vitest';

import { findMeal, historyDays } from '../utils/mealDays';
import { mealFormSchema, toMealContent, toMealFormValues } from '../utils/mealForm';
import {
  canLeaveLeftovers,
  daysSince,
  formatDaysAgo,
  formatHistoryDay,
  formatMealName,
  formatSlotPhrase,
  formatTargetTitle,
} from '../utils/mealFormat';
import { meal } from './fixtures';

const TODAY = '2026-12-09';

describe('mealFormat', () => {
  it('arma el encabezado del día del historial', () => {
    expect(formatHistoryDay(TODAY, TODAY)).toBe('Hoy · miércoles 09/12');
    expect(formatHistoryDay('2026-12-10', TODAY)).toBe('Mañana · jueves 10/12');
    expect(formatHistoryDay('2026-12-06', TODAY)).toBe('Domingo 06/12');
  });

  it('nombra el turno con su día', () => {
    expect(formatSlotPhrase(TODAY, 'DINNER', TODAY)).toBe('la cena de hoy');
    expect(formatSlotPhrase('2026-12-10', 'LUNCH', TODAY)).toBe('el almuerzo de mañana');
    expect(formatTargetTitle({ date: TODAY, slot: 'DINNER' }, TODAY)).toBe('Cena de hoy');
  });

  it('cuenta los días desde la última vez', () => {
    expect(formatDaysAgo(daysSince(null, TODAY))).toBe('Nunca');
    expect(formatDaysAgo(daysSince(TODAY, TODAY))).toBe('Hoy');
    expect(formatDaysAgo(daysSince('2026-12-08', TODAY))).toBe('Ayer');
    expect(formatDaysAgo(daysSince('2026-11-30', TODAY))).toBe('Hace 9 días');
  });

  it('muestra «Salteada» y solo deja sobras de platos del catálogo', () => {
    expect(formatMealName(meal({ kind: 'SKIPPED', name: null, dishId: null }))).toBe('Salteada');
    expect(canLeaveLeftovers(meal())).toBe(true);
    expect(canLeaveLeftovers(meal({ kind: 'OTHER', dishId: null }))).toBe(false);
  });
});

describe('mealDays', () => {
  it('encuentra la comida del día y el turno', () => {
    const days = [{ date: TODAY, meals: [meal()] }];
    expect(findMeal(days, TODAY, 'DINNER')?.id).toBe('m1');
    expect(findMeal(days, TODAY, 'LUNCH')).toBeUndefined();
  });

  it('ordena del más nuevo al más viejo, sin repetir, y agrega hoy aunque esté vacío', () => {
    const days = historyDays(
      [
        [{ date: '2026-12-08', meals: [meal({ id: 'a' })] }],
        [
          { date: '2026-12-08', meals: [meal({ id: 'a' })] },
          { date: '2026-12-05', meals: [] },
        ],
      ],
      TODAY
    );
    expect(days.map(day => day.date)).toEqual([TODAY, '2026-12-08', '2026-12-05']);
    expect(historyDays([[]], null)).toEqual([]);
  });
});

describe('mealForm', () => {
  it('pide el plato o el nombre según la opción', () => {
    const base = toMealFormValues(TODAY, 'DINNER');
    expect(mealFormSchema.safeParse(base).success).toBe(false);
    expect(mealFormSchema.safeParse({ ...base, choice: 'OTHER' }).success).toBe(false);
    expect(mealFormSchema.safeParse({ ...base, choice: 'SKIPPED' }).success).toBe(true);
  });

  it('carga los valores de la comida y arma el body', () => {
    const values = toMealFormValues(
      TODAY,
      'DINNER',
      meal({ kind: 'OTHER', dishId: null, name: 'Pizza', isCheat: true })
    );
    expect(values).toMatchObject({ choice: 'OTHER', name: 'Pizza', isCheat: true });
    expect(toMealContent({ ...values, name: ' Pizza ' })).toEqual({ kind: 'OTHER', name: 'Pizza', isCheat: true });
    expect(toMealContent(toMealFormValues(TODAY, 'DINNER', meal()))).toEqual({ kind: 'DISH', dishId: 'd1' });
  });
});
