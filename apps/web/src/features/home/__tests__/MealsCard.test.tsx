import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/__tests__/helpers';

import { MealsCard } from '../components/MealsCard';

import type { Meal } from '@omni/shared/meals';

import { screen } from '@testing-library/react';

const useMealsWidget = vi.fn();

vi.mock('../hooks/useMealsWidget', () => ({ useMealsWidget: () => useMealsWidget() }));
vi.mock('../hooks/useToday', () => ({ useToday: () => '2026-12-09' }));

const meal = (overrides: Partial<Meal>): Meal => ({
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
  createdAt: '',
  updatedAt: '',
  ...overrides,
});

const state = (value: Record<string, unknown>) =>
  useMealsWidget.mockReturnValue({
    days: [],
    leftovers: [],
    isLoading: false,
    error: undefined,
    mutate: vi.fn(),
    ...value,
  });

const renderCard = () =>
  renderWithProviders(
    <MemoryRouter>
      <MealsCard />
    </MemoryRouter>
  );

describe('MealsCard', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(2026, 11, 9, 20, 0));
  });

  afterEach(() => vi.useRealTimers());

  it('sin elegir muestra las sobras y «Sugerime»', () => {
    state({
      leftovers: [
        { id: 'l1', dishId: 'd1', name: 'Guiso', sourceMealId: 'm0', cookedOn: '2026-12-08', expiresOn: '2026-12-10' },
      ],
    });
    renderCard();

    expect(screen.getByRole('heading', { name: 'Comidas · cena de hoy' })).toBeInTheDocument();
    expect(screen.getByText('Todavía no eligieron.')).toBeInTheDocument();
    expect(screen.getByText('Hay sobras de Guiso')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sugerime' })).toHaveAttribute('href', '/meals');
  });

  it('registrada muestra el plato y el próximo turno pendiente', () => {
    state({ days: [{ date: '2026-12-09', meals: [meal({})] }] });
    renderCard();

    expect(screen.getByText('Registrada')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Milanesas' })).toBeInTheDocument();
    expect(screen.getByText('Almuerzo de mañana: sin elegir')).toBeInTheDocument();
  });

  it('si falla muestra el error con reintento', () => {
    state({ error: new Error('x'), days: undefined });
    renderCard();

    expect(screen.getByText('No pudimos cargar las comidas')).toBeInTheDocument();
  });
});
