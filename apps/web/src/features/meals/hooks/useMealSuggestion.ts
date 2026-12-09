import { useCallback, useState } from 'react';

import { buildQueryString, fetcher, SWR_KEYS } from '@/shared/api';

import type { MealSuggestion, MealSuggestionEmptyReason, MealSuggestionPick, MealTarget } from '@omni/shared/meals';

interface SuggestionRound {
  targetKey: string;
  excluded: string[];
  pick: MealSuggestionPick | null;
  reason: MealSuggestionEmptyReason | null;
}

/**
 * La ronda de «Sugerime» / «Otra» de un turno. Cada sorteo es un GET nuevo a la API (no se cachea: es al azar) con los
 * platos ya descartados en `exclude`. La ronda vive en el componente y se reinicia al cambiar de turno o al salir de
 * la pantalla. Con `EXHAUSTED` queda el último plato a la vista para poder elegirlo igual.
 */
export function useMealSuggestion(target: MealTarget) {
  const targetKey = `${target.date}|${target.slot}`;
  const [round, setRound] = useState<SuggestionRound | null>(null);
  const [loading, setLoading] = useState(false);
  const current = round?.targetKey === targetKey ? round : null;

  const request = useCallback(
    async (excluded: string[], previous: MealSuggestionPick | null) => {
      setLoading(true);
      try {
        const query = buildQueryString({ date: target.date, slot: target.slot, exclude: excluded.join(',') });
        const result = await fetcher<MealSuggestion>(`${SWR_KEYS.meals.suggestion}${query}`);
        setRound({
          targetKey,
          excluded,
          pick: result.suggestion ?? (result.reason === 'EXHAUSTED' ? previous : null),
          reason: result.reason,
        });
      } finally {
        setLoading(false);
      }
    },
    [target.date, target.slot, targetKey]
  );

  const suggest = useCallback(() => request([], null), [request]);

  const next = useCallback(() => {
    if (!current?.pick) return request([], null);
    return request([...current.excluded, current.pick.dish.id], current.pick);
  }, [current, request]);

  const clear = useCallback(() => setRound(null), []);

  return {
    pick: current?.pick ?? null,
    reason: current?.reason ?? null,
    active: current !== null,
    loading,
    suggest,
    next,
    clear,
  };
}
