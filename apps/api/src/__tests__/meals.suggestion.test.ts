import { describe, expect, it } from 'vitest';
import { MEAL_SUGGESTION_MAX_WEIGHT } from '@omni/shared/meals';

import { pickSuggestion } from '../meals/meals.suggestion';

const date = '2026-11-30';

function dish(id: string, lastEatenOn: string | null) {
  return { id, name: id, lastEatenOn };
}

describe('pickSuggestion', () => {
  it('sin candidatos devuelve null', () => {
    expect(pickSuggestion([], { date, windowDays: 4 })).toBeNull();
  });

  it('deja afuera lo comido dentro de la ventana', () => {
    const candidates = [dish('a', '2026-11-29'), dish('b', '2026-11-27'), dish('c', '2026-11-26')];
    for (const r of [0, 0.5, 0.999]) {
      expect(pickSuggestion(candidates, { date, windowDays: 4, random: () => r })).toEqual({
        id: 'c',
        daysSinceLastEaten: 4,
        fallback: false,
      });
    }
  });

  it('pesa por días desde la última vez y nunca comido pesa el máximo', () => {
    const candidates = [dish('a', '2026-11-20'), dish('b', null)];
    const total = 10 + MEAL_SUGGESTION_MAX_WEIGHT;
    expect(pickSuggestion(candidates, { date, windowDays: 4, random: () => 9.9 / total })?.id).toBe('a');
    expect(pickSuggestion(candidates, { date, windowDays: 4, random: () => 10.1 / total })).toEqual({
      id: 'b',
      daysSinceLastEaten: null,
      fallback: false,
    });
  });

  it('el peso tiene tope: hace 100 días pesa igual que nunca', () => {
    const candidates = [dish('a', '2026-08-22'), dish('b', null)];
    expect(pickSuggestion(candidates, { date, windowDays: 4, random: () => 0.49 })?.id).toBe('a');
    expect(pickSuggestion(candidates, { date, windowDays: 4, random: () => 0.51 })?.id).toBe('b');
  });

  it('si la ventana deja todo afuera, devuelve el más viejo con fallback', () => {
    const candidates = [dish('a', '2026-11-29'), dish('b', '2026-11-28'), dish('c', '2026-11-30')];
    expect(pickSuggestion(candidates, { date, windowDays: 4, random: () => 0 })).toEqual({
      id: 'b',
      daysSinceLastEaten: 2,
      fallback: true,
    });
  });

  it('una comida posterior a la fecha cuenta como de hoy', () => {
    const candidates = [dish('a', '2026-12-01'), dish('b', '2026-11-20')];
    expect(pickSuggestion(candidates, { date, windowDays: 4, random: () => 0 })?.id).toBe('b');
  });

  it('el resultado no depende del orden de entrada', () => {
    const forward = [dish('a', null), dish('b', '2026-11-10'), dish('c', '2026-11-25')];
    const backward = [...forward].reverse();
    for (const r of [0.1, 0.4, 0.8]) {
      expect(pickSuggestion(forward, { date, windowDays: 4, random: () => r })).toEqual(
        pickSuggestion(backward, { date, windowDays: 4, random: () => r })
      );
    }
  });
});
