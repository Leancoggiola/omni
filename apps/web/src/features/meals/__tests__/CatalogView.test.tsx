import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/__tests__/helpers';

import { CatalogView } from '../components/Catalog/CatalogView';
import { dish } from './fixtures';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const mocks = vi.hoisted(() => ({
  dishes: { dishes: undefined as unknown, isLoading: false, error: undefined as unknown, mutate: vi.fn() },
}));

vi.mock('../hooks/useMealDishes', () => ({ useMealDishes: () => mocks.dishes }));
vi.mock('../hooks/useMealClock', () => ({ useMealClock: () => ({ today: '2026-12-09', hour: 20 }) }));
vi.mock('../hooks/useMealSettings', () => ({
  useMealSettings: () => ({ settings: undefined, updateSettings: vi.fn() }),
}));
vi.mock('../hooks/useMealDishMutations', () => ({
  useMealDishMutations: () => ({
    createDish: vi.fn(),
    createDishesBulk: vi.fn(),
    updateDish: vi.fn(),
    setDishPaused: vi.fn(),
    deleteDish: vi.fn(),
  }),
}));

const renderView = () =>
  renderWithProviders(
    <MemoryRouter>
      <CatalogView />
    </MemoryRouter>
  );

describe('CatalogView', () => {
  beforeEach(() => {
    mocks.dishes = { dishes: undefined, isLoading: false, error: undefined, mutate: vi.fn() };
  });

  it('si falla la carga muestra el error con reintento, no el catálogo vacío', async () => {
    mocks.dishes = { ...mocks.dishes, error: new Error('x'), dishes: [] };
    renderView();

    expect(screen.getByText('No pudimos cargar el catálogo')).toBeInTheDocument();
    expect(screen.queryByText('Todavía no hay platos')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(mocks.dishes.mutate).toHaveBeenCalled();
  });

  it('sin platos ofrece los típicos', () => {
    mocks.dishes = { ...mocks.dishes, dishes: [] };
    renderView();

    expect(screen.getByText('Todavía no hay platos')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Elegir platos típicos' })).toBeInTheDocument();
  });

  it('filtra los pausados aparte y ofrece agregar lo que no encuentra', async () => {
    mocks.dishes = {
      ...mocks.dishes,
      dishes: [dish(), dish({ id: 'd2', name: 'Guiso', pausedAt: '2026-12-01T00:00:00.000Z' })],
    };
    renderView();

    expect(screen.getByText('1 plato · 1 pausado · compartido con tu hogar')).toBeInTheDocument();
    expect(screen.getByText('Milanesas')).toBeInTheDocument();
    expect(screen.queryByText('Guiso')).not.toBeInTheDocument();

    await userEvent.click(screen.getByText('Pausados · 1'));
    expect(screen.getByText('Guiso')).toBeInTheDocument();

    await userEvent.type(screen.getByRole('textbox', { name: 'Buscar plato' }), 'Ñoquis');
    expect(screen.getByRole('button', { name: 'Agregar «Ñoquis»' })).toBeInTheDocument();
  });
});
