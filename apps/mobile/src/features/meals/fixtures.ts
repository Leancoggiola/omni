import type { Meal, MealDish, MealLeftover } from '@omni/shared/meals';

export const TODAY = '2026-11-30';

/** Plato de prueba: activo, para los dos turnos, sin esfuerzo y nunca comido salvo que se pise. */
export function dish(overrides: Partial<MealDish> & Pick<MealDish, 'id' | 'name'>): MealDish {
  return {
    createdById: 'u1',
    updatedById: 'u1',
    slot: 'BOTH',
    effort: null,
    pausedAt: null,
    lastEatenOn: null,
    createdAt: '',
    updatedAt: '',
    ...overrides,
  };
}

/** Comida de prueba: la cena de hoy con un plato, registrada por `u1`. */
export function meal(overrides: Partial<Meal> = {}): Meal {
  return {
    id: 'm1',
    createdById: 'u1',
    updatedById: 'u1',
    date: TODAY,
    slot: 'DINNER',
    kind: 'DISH',
    dishId: 'd1',
    name: 'Milanesas con puré',
    isCheat: false,
    leftover: null,
    createdAt: '',
    updatedAt: '',
    ...overrides,
  };
}

/** Sobras de prueba: guiso de ayer que vence en dos días. */
export function leftover(overrides: Partial<MealLeftover> = {}): MealLeftover {
  return {
    id: 'l1',
    dishId: 'd9',
    name: 'Guiso de lentejas',
    sourceMealId: 'm0',
    cookedOn: '2026-11-29',
    expiresOn: '2026-12-02',
    ...overrides,
  };
}
