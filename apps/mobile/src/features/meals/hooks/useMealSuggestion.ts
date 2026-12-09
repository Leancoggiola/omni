import { useCallback, useState } from 'react';

import { api, API_KEYS, buildQueryString } from '@/shared/api';

import type { MealSuggestion, MealSuggestionPick, MealTurn } from '@omni/shared/meals';

type Round = {
  turnKey: string;
  pick: MealSuggestionPick | null;
  excluded: string[];
  exhausted: boolean;
  noDishes: boolean;
};

const turnKeyOf = (turn: MealTurn) => `${turn.date}|${turn.slot}`;

const emptyRound = (turnKey: string): Round => ({
  turnKey,
  pick: null,
  excluded: [],
  exhausted: false,
  noDishes: false,
});

/**
 * Ronda de sugerencias de un turno (vive en el cliente y se reinicia al cambiar de turno o salir de la pantalla).
 * `suggest` pide la primera, `another` («Otra») descarta la actual y pide otra con los descartados en `exclude`; si
 * no queda ninguna, la ronda queda `exhausted` con el último plato a la vista. `skipIds` arranca la ronda con platos ya
 * descartados (el que estaba registrado, en «Sugerime otra»). Tira si el request falla; la ronda queda como estaba.
 */
export function useMealSuggestion(turn: MealTurn) {
  const turnKey = turnKeyOf(turn);
  const [stored, setStored] = useState<Round>(() => emptyRound(turnKey));
  const [loading, setLoading] = useState(false);
  const round = stored.turnKey === turnKey ? stored : emptyRound(turnKey);

  const request = useCallback(
    async (base: Round, excluded: string[]) => {
      setLoading(true);
      try {
        const query = buildQueryString({ date: turn.date, slot: turn.slot, exclude: excluded.join(',') });
        const response = await api.get<MealSuggestion>(`${API_KEYS.meals.suggestion}${query}`);
        if (response.suggestion) {
          setStored({ ...base, pick: response.suggestion, excluded, exhausted: false, noDishes: false });
        } else if (response.reason === 'EXHAUSTED') {
          setStored({ ...base, excluded, exhausted: true });
        } else {
          setStored({ ...base, pick: null, excluded, noDishes: true });
        }
      } finally {
        setLoading(false);
      }
    },
    [turn.date, turn.slot]
  );

  const suggest = useCallback((skipIds: string[] = []) => request(emptyRound(turnKey), skipIds), [request, turnKey]);

  const another = useCallback(() => {
    const excluded = round.pick ? [...round.excluded, round.pick.dish.id] : round.excluded;
    return request(round, excluded);
  }, [request, round]);

  const reset = useCallback(() => setStored(emptyRound(turnKey)), [turnKey]);

  const discarded = round.pick ? round.excluded.filter(id => id !== round.pick?.dish.id).length : 0;

  return { ...round, discarded, loading, suggest, another, reset };
}
