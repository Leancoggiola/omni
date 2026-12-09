import type { Meal, MealDish } from '@omni/shared/meals';

/** Plato del catálogo con valores por defecto. */
export const dish = (overrides: Partial<MealDish> = {}): MealDish => ({
  id: 'd1',
  createdById: 'u1',
  updatedById: null,
  name: 'Milanesas',
  slot: 'BOTH',
  effort: null,
  pausedAt: null,
  lastEatenOn: null,
  createdAt: '2026-12-01T00:00:00.000Z',
  updatedAt: '2026-12-01T00:00:00.000Z',
  ...overrides,
});

/** Comida registrada con valores por defecto. */
export const meal = (overrides: Partial<Meal> = {}): Meal => ({
  id: 'm1',
  createdById: 'u1',
  updatedById: null,
  date: '2026-12-09',
  slot: 'DINNER',
  kind: 'DISH',
  dishId: 'd1',
  name: 'Milanesas',
  isCheat: false,
  leftover: null,
  createdAt: '2026-12-09T00:00:00.000Z',
  updatedAt: '2026-12-09T00:00:00.000Z',
  ...overrides,
});
