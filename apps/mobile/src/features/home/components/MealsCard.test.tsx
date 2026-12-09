import { fireEvent, render, screen } from '@testing-library/react-native';

import { MealsCard } from './MealsCard';

import type { Meal, MealLeftover } from '@omni/shared/meals';

const mockUseMealsToday = jest.fn();
const mockNavigate = jest.fn();
const mockRetry = jest.fn();

jest.mock('tamagui', () => jest.requireActual('@/test/tamaguiMock'));
jest.mock('@/core/theme', () => jest.requireActual('@/test/themeMock'));
jest.mock('expo-router', () => ({ useRouter: () => ({ navigate: mockNavigate }) }));
jest.mock('../hooks/useToday', () => ({ useToday: () => '2026-11-30' }));
jest.mock('../hooks/useMealsToday', () => ({ useMealsToday: () => mockUseMealsToday() }));

const meal = (slot: Meal['slot'], name: string): Meal => ({
  id: `m-${slot}`,
  createdById: 'u1',
  updatedById: 'u1',
  date: '2026-11-30',
  slot,
  kind: 'DISH',
  dishId: 'd1',
  name,
  isCheat: false,
  leftover: null,
  createdAt: '',
  updatedAt: '',
});

const leftover: MealLeftover = {
  id: 'l1',
  dishId: 'd2',
  name: 'Guiso de lentejas',
  sourceMealId: 'm0',
  cookedOn: '2026-11-29',
  expiresOn: '2026-12-02',
};

const state = (value: Record<string, unknown>) =>
  mockUseMealsToday.mockReturnValue({
    meals: [],
    leftovers: [],
    isLoading: false,
    error: undefined,
    retry: mockRetry,
    ...value,
  });

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers().setSystemTime(new Date(2026, 10, 30, 20, 0));
});

afterEach(() => {
  jest.useRealTimers();
});

describe('MealsCard', () => {
  it('sin elegir muestra las sobras y «Sugerime» lleva a Comidas', async () => {
    state({ leftovers: [leftover] });
    await render(<MealsCard />);
    expect(screen.getByText('Comidas · cena de hoy')).toBeTruthy();
    expect(screen.getByText('Sin elegir')).toBeTruthy();
    expect(screen.getByText('Hay sobras de Guiso de lentejas')).toBeTruthy();
    expect(screen.getByText('Vencen el miércoles 02/12')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Sugerime' }));
    expect(mockNavigate).toHaveBeenCalledWith('/meals');
  });

  it('con la cena registrada muestra el plato y el próximo turno sin elegir', async () => {
    state({ meals: [meal('DINNER', 'Milanesas con puré')] });
    await render(<MealsCard />);
    expect(screen.getByText('Registrada')).toBeTruthy();
    expect(screen.getByText('Milanesas con puré')).toBeTruthy();
    expect(screen.getByText('Mañana: almuerzo sin elegir')).toBeTruthy();
  });

  it('antes de las 16 h muestra el almuerzo', async () => {
    jest.setSystemTime(new Date(2026, 10, 30, 11, 0));
    state({});
    await render(<MealsCard />);
    expect(screen.getByText('Comidas · almuerzo de hoy')).toBeTruthy();
  });

  it('el error ofrece reintentar y no se muestra como vacío', async () => {
    state({ meals: undefined, error: new Error('red') });
    await render(<MealsCard />);
    expect(screen.queryByText('Todavía no eligieron.')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: /Reintentar/ }));
    expect(mockRetry).toHaveBeenCalled();
  });
});
