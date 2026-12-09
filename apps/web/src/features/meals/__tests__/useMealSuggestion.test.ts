import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useMealSuggestion } from '../hooks/useMealSuggestion';
import { dish } from './fixtures';

import { act, renderHook } from '@testing-library/react';

const fetcher = vi.fn();

vi.mock('@/shared/api', async importOriginal => ({
  ...(await importOriginal<typeof import('@/shared/api')>()),
  fetcher: (...args: unknown[]) => fetcher(...args),
}));

const pick = (id: string, name: string) => ({ dish: dish({ id, name }), daysSinceLastEaten: null, fallback: false });

describe('useMealSuggestion', () => {
  beforeEach(() => fetcher.mockReset());

  it('«Otra» excluye los platos ya vistos y, si se agotan, deja el último a la vista', async () => {
    fetcher
      .mockResolvedValueOnce({ suggestion: pick('a', 'Tarta'), reason: null })
      .mockResolvedValueOnce({ suggestion: pick('b', 'Guiso'), reason: null })
      .mockResolvedValueOnce({ suggestion: null, reason: 'EXHAUSTED' });
    const { result } = renderHook(() => useMealSuggestion({ date: '2026-12-09', slot: 'DINNER' }));

    await act(() => result.current.suggest());
    expect(result.current.pick?.dish.name).toBe('Tarta');
    expect(fetcher).toHaveBeenLastCalledWith(expect.stringContaining('slot=DINNER'));

    await act(() => result.current.next());
    expect(fetcher).toHaveBeenLastCalledWith(expect.stringContaining('exclude=a'));
    expect(result.current.pick?.dish.name).toBe('Guiso');

    await act(() => result.current.next());
    expect(fetcher).toHaveBeenLastCalledWith(expect.stringContaining('exclude=a%2Cb'));
    expect(result.current.reason).toBe('EXHAUSTED');
    expect(result.current.pick?.dish.name).toBe('Guiso');
  });

  it('la ronda se reinicia al cambiar de turno', async () => {
    fetcher.mockResolvedValueOnce({ suggestion: pick('a', 'Tarta'), reason: null });
    const { result, rerender } = renderHook(({ slot }) => useMealSuggestion({ date: '2026-12-09', slot }), {
      initialProps: { slot: 'DINNER' as 'DINNER' | 'LUNCH' },
    });

    await act(() => result.current.suggest());
    expect(result.current.active).toBe(true);

    rerender({ slot: 'LUNCH' });
    expect(result.current.active).toBe(false);
    expect(result.current.pick).toBeNull();
  });
});
