import { act, renderHook, waitFor } from '@testing-library/react-native';
import { SWRConfig } from 'swr';

import { mealEntriesKey } from '../utils/mealKeys';
import { useMealHistory } from './useMealHistory';
import { useMealsMutations } from './useMealsMutations';

import type { ReactNode } from 'react';

const mockPost = jest.fn();

jest.mock('@/shared/api', () => ({
  ...jest.requireActual('@/shared/api/keys'),
  api: { post: (...args: unknown[]) => mockPost(...args) },
}));

function day(date: string) {
  return { date, lunch: null, dinner: null };
}

function page(dates: string[]) {
  return { items: dates.map(day), total: dates.length, page: 1, limit: 30 };
}

function wrapperWith(fetcher: jest.Mock) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <SWRConfig value={{ provider: () => new Map(), fetcher, dedupingInterval: 0 }}>{children}</SWRConfig>;
  };
}

beforeEach(() => jest.clearAllMocks());

describe('useMealsMutations', () => {
  it('una comida cargada aparece en el historial montado sin volver a entrar', async () => {
    const fetcher = jest.fn().mockResolvedValue(page(['2026-12-09']));
    const { result } = await renderHook(() => ({ history: useMealHistory(), mutations: useMealsMutations() }), {
      wrapper: wrapperWith(fetcher),
    });
    await waitFor(() => expect(result.current.history.days).toHaveLength(1));

    fetcher.mockResolvedValue(page(['2026-12-09', '2026-12-08']));
    mockPost.mockResolvedValue({ id: 'm1' });
    await act(async () => {
      await result.current.mutations.createMeal({ date: '2026-12-08', slot: 'DINNER', kind: 'SKIPPED' });
    });

    await waitFor(() => expect(result.current.history.days).toHaveLength(2));
    expect(fetcher).toHaveBeenCalledWith(mealEntriesKey(1));
  });

  it('revalida aunque la API responda error', async () => {
    const fetcher = jest.fn().mockResolvedValue(page([]));
    const { result } = await renderHook(() => ({ history: useMealHistory(), mutations: useMealsMutations() }), {
      wrapper: wrapperWith(fetcher),
    });
    await waitFor(() => expect(result.current.history.days).toEqual([]));

    fetcher.mockResolvedValue(page(['2026-12-08']));
    mockPost.mockRejectedValue(new Error('Turno ocupado'));
    await act(async () => {
      await expect(
        result.current.mutations.createMeal({ date: '2026-12-08', slot: 'DINNER', kind: 'SKIPPED' })
      ).rejects.toThrow('Turno ocupado');
    });

    await waitFor(() => expect(result.current.history.days).toHaveLength(1));
  });
});
