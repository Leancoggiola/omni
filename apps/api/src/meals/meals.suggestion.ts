import { compareNames } from '@omni/shared/common';
import { MEAL_SUGGESTION_MAX_WEIGHT, daysBetweenIsoDates } from '@omni/shared/meals';

export interface SuggestionCandidate {
  id: string;
  name: string;
  lastEatenOn: string | null;
}

export interface SuggestionPick {
  id: string;
  daysSinceLastEaten: number | null;
  fallback: boolean;
}

interface PickOptions {
  date: string;
  windowDays: number;
  random?: () => number;
}

/**
 * Días desde la última vez que se comió el plato hasta `date`; `null` si nunca se comió. Una comida posterior a `date`
 * (mañana ya cargado) cuenta como 0: está tan cerca como si fuera hoy.
 */
function daysSince(candidate: SuggestionCandidate, date: string): number | null {
  if (candidate.lastEatenOn === null) return null;
  return Math.max(0, daysBetweenIsoDates(candidate.lastEatenOn, date));
}

/**
 * Sorteo de la sugerencia entre candidatos ya filtrados (activos, aptos para el turno y fuera del `exclude`). Quedan
 * afuera los comidos hace menos de `windowDays` días; entre el resto, cada plato pesa los días desde la última vez,
 * con tope `MEAL_SUGGESTION_MAX_WEIGHT`, y uno que nunca se comió pesa el tope. Si la ventana deja todo afuera, devuelve
 * el que hace más que no comen con `fallback: true`. Sin candidatos devuelve `null`. Los candidatos se ordenan por
 * nombre antes de sortear, así que con el mismo `random` el resultado no depende del orden de entrada.
 */
export function pickSuggestion(
  candidates: readonly SuggestionCandidate[],
  { date, windowDays, random = Math.random }: PickOptions
): SuggestionPick | null {
  if (candidates.length === 0) return null;
  const sorted = [...candidates].sort((a, b) => compareNames(a.name, b.name) || a.id.localeCompare(b.id));
  const scored = sorted.map(candidate => ({ candidate, days: daysSince(candidate, date) }));
  const eligible = scored.filter(({ days }) => days === null || days >= windowDays);

  if (eligible.length === 0) {
    const oldest = scored.reduce((best, current) => ((current.days ?? 0) > (best.days ?? 0) ? current : best));
    return { id: oldest.candidate.id, daysSinceLastEaten: oldest.days, fallback: true };
  }

  const weights = eligible.map(({ days }) => Math.min(days ?? MEAL_SUGGESTION_MAX_WEIGHT, MEAL_SUGGESTION_MAX_WEIGHT));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let threshold = random() * total;
  const index = weights.findIndex(weight => {
    threshold -= weight;
    return threshold < 0;
  });
  const chosen = eligible[index === -1 ? eligible.length - 1 : index]!;
  return { id: chosen.candidate.id, daysSinceLastEaten: chosen.days, fallback: false };
}
