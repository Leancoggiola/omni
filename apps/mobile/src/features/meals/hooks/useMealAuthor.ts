import { useAuth } from '@/core/auth';
import { useHousehold } from '@/core/household';

import type { Meal } from '@omni/shared/meals';

/**
 * «Registraste vos» / «Registró Ana» de una comida, solo con el hogar compartido (con una sola persona no aporta).
 * Devuelve `null` si no hay a quién nombrar (hogar sin cargar, cuenta borrada o ex integrante).
 */
export function useMealAuthor() {
  const { household } = useHousehold();
  const { user } = useAuth();
  const members = household?.members ?? [];
  const shared = members.length > 1;

  return (meal: Meal): string | null => {
    if (!shared || !meal.createdById) return null;
    const member = members.find(candidate => candidate.userId === meal.createdById);
    if (!member) return null;
    return member.username === user?.username ? 'Registraste vos' : `Registró ${member.name.split(' ')[0]}`;
  };
}
