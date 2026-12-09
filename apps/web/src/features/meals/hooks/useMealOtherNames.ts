import useSWR from 'swr';

import { buildQueryString, SWR_KEYS } from '@/shared/api';

/** Autocompletado de «Comimos otra cosa»: lo que el hogar cargó antes como otra cosa (no el catálogo). */
export function useMealOtherNames(query: string) {
  const key = `${SWR_KEYS.meals.otherNames}${buildQueryString({ q: query.trim() })}`;
  const { data, isLoading, error } = useSWR<string[]>(key, { keepPreviousData: true });

  return { names: data ?? [], isLoading, error };
}
