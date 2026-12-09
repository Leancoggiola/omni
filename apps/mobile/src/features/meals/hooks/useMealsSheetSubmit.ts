import { useCallback, useRef, useState } from 'react';

import type { MealsSubmitResult } from '../utils/mealsSubmit';

type SheetError = { message: string; help?: string };

/**
 * Envío de un formulario en hoja: `submitting` (la hoja no se cierra a mitad de camino) y `error` (se muestra en un
 * `Banner` adentro: con la hoja visible los toasts quedan tapados). Si sale bien o la pantalla resuelve `closed`
 * llama a `close`; con un error la hoja queda abierta con lo cargado. El guard contra el doble envío es un ref.
 */
export function useMealsSheetSubmit<T>(submit: (values: T) => Promise<MealsSubmitResult>, close: () => void) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<SheetError | null>(null);
  const busy = useRef(false);

  const run = useCallback(
    async (values: T) => {
      if (busy.current) return;
      busy.current = true;
      setSubmitting(true);
      setError(null);
      try {
        const result = await submit(values);
        if (result.status === 'error') setError({ message: result.message, help: result.help });
        else close();
      } finally {
        busy.current = false;
        setSubmitting(false);
      }
    },
    [submit, close]
  );

  return { submitting, error, run };
}
