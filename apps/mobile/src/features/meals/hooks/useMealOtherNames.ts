import useSWR from 'swr';

import { API_KEYS, buildQueryString } from '@/shared/api';
import { useDebouncedValue } from '@/shared/ui';

const OTHER_NAMES_DEBOUNCE_MS = 250;

/** Autocompletado de «Comimos otra cosa»: lo que el hogar cargó antes como otra cosa, filtrado por `query`. */
export function useMealOtherNames(query: string) {
  const debounced = useDebouncedValue(query.trim(), OTHER_NAMES_DEBOUNCE_MS);
  const { data, error, isLoading } = useSWR<string[]>(
    `${API_KEYS.meals.otherNames}${buildQueryString({ q: debounced })}`
  );

  return { names: data ?? [], error, isLoading };
}
