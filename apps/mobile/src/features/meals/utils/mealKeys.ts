import { unstable_serialize } from 'swr/infinite';

import { API_KEYS, buildQueryString } from '@/shared/api';

/** Página `page` del historial (`GET /entries`). La primera trae hoy y mañana: la usan Hoy y el widget de Inicio. */
export function mealEntriesKey(page: number): string {
  return `${API_KEYS.meals.entries}${buildQueryString({ page })}`;
}

/**
 * Key con la que `useSWRInfinite` guarda las páginas del historial: el `mutate` con filtro de SWR no recorre las keys
 * `$inf$`, así que se invalida por nombre.
 */
export function mealHistoryPagesKey(): string {
  return unstable_serialize(() => mealEntriesKey(1));
}
