import { useCallback } from 'react';
import { useSWRConfig } from 'swr';

import { isMealsKey } from '@omni/shared/meals';

/**
 * Revalida todas las keys de Comidas sin vaciar lo que se ve. Las escrituras la llaman al terminar, salgan bien o
 * mal: un 409 o un 404 suelen ser cambios de la otra persona del hogar, y la pantalla tiene que mostrarlos.
 */
export function useMealsRevalidate() {
  const { mutate } = useSWRConfig();

  return useCallback(
    () =>
      mutate(isMealsKey).then(
        () => undefined,
        () => undefined
      ),
    [mutate]
  );
}
