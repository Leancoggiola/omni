import { FC } from 'react';
import { Badge, Group } from '@mantine/core';

import type { Meal } from '@omni/shared/meals';

/** De sobras, Dejó sobras, Cheat meal, Salteada y Fuera del catálogo; una comida puede tener más de uno. */
export const MealBadges: FC<{ meal: Meal }> = ({ meal }) => {
  const outside = meal.kind === 'OTHER' || (meal.kind !== 'SKIPPED' && meal.dishId === null);

  return (
    <Group gap="xs" wrap="wrap">
      {meal.kind === 'LEFTOVER' && (
        <Badge size="sm" variant="light" color="brand">
          De sobras
        </Badge>
      )}
      {meal.leftover && (
        <Badge size="sm" variant="light" color="terracotta">
          Dejó sobras
        </Badge>
      )}
      {meal.isCheat && (
        <Badge size="sm" variant="filled" color="destructive">
          Cheat meal
        </Badge>
      )}
      {meal.kind === 'SKIPPED' && (
        <Badge size="sm" variant="light" color="gray">
          Salteada
        </Badge>
      )}
      {outside && (
        <Badge size="sm" variant="light" color="gray">
          Fuera del catálogo
        </Badge>
      )}
    </Group>
  );
};
