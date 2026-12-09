import { ApiError } from '@/shared/api';
import { getErrorMessage } from '@/shared/ui';

/**
 * Resultado de enviar un formulario de Comidas en una hoja: `done` (se guardó), `closed` (no se guardó pero la hoja
 * se cierra, p. ej. el plato ya no existe) o `error` (la hoja queda abierta con el mensaje en un `Banner` y, si hay,
 * una línea de ayuda del cliente debajo).
 */
export type MealsSubmitResult =
  | { status: 'done' }
  | { status: 'closed' }
  | { status: 'error'; message: string; help?: string };

/** El error de una escritura como resultado de hoja: el mensaje de la API, o `fallback` si es de red; `conflictHelp` acompaña a un 409. */
export function toSubmitError(err: unknown, fallback: string, conflictHelp?: string): MealsSubmitResult {
  const conflict = err instanceof ApiError && err.status === 409;
  return { status: 'error', message: getErrorMessage(err, fallback), help: conflict ? conflictHelp : undefined };
}

/** La API respondió 404: lo que se editaba ya no existe (la otra persona lo borró). */
export function isNotFound(err: unknown): boolean {
  return err instanceof ApiError && err.status === 404;
}

/** La API respondió 409 (turno ya registrado, nombre repetido, sobras que ya no están). */
export function isConflict(err: unknown): boolean {
  return err instanceof ApiError && err.status === 409;
}
