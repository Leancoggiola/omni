import { FC } from 'react';
import { Badge, Button, Menu, Stack, Switch, Text } from '@mantine/core';

import { canLeaveLeftovers, formatMealName } from '../../utils/mealFormat';
import { MealAuthor } from '../MealAuthor';
import { NextMealCard } from './NextMealCard';

import type { Meal } from '@omni/shared/meals';

import { formatMealDayLabel, MEAL_LEFTOVER_DAYS } from '@omni/shared/meals';
import { HamburgerIcon, ListBulletsIcon, PencilSimpleIcon, ShuffleIcon, TrashIcon } from '@phosphor-icons/react';

interface RegisteredMealCardProps {
  meal: Meal;
  title: string;
  today: string;
  saving: boolean;
  onSuggest: () => void;
  onPick: () => void;
  onOther: () => void;
  onDelete: () => void;
  onToggleLeftovers: (left: boolean) => void;
}

/** «De sobras», «Cheat meal · fuera del catálogo»…: qué fue la comida, debajo del nombre. */
function mealKindLine(meal: Meal): string | null {
  if (meal.kind === 'LEFTOVER') return 'De sobras';
  if (meal.kind === 'OTHER') return meal.isCheat ? 'Cheat meal · fuera del catálogo' : 'Fuera del catálogo';
  return null;
}

/**
 * El turno ya registrado: nombre, quién lo cargó, el switch «Quedaron sobras» (solo comidas del catálogo) y «Cambiar»,
 * un menú que reemplaza lo registrado (sugerir otra, elegir, otra cosa) o lo borra.
 */
export const RegisteredMealCard: FC<RegisteredMealCardProps> = ({
  meal,
  title,
  today,
  saving,
  onSuggest,
  onPick,
  onOther,
  onDelete,
  onToggleLeftovers,
}) => {
  const kindLine = mealKindLine(meal);
  const leftover = meal.leftover;

  return (
    <NextMealCard
      overline={meal.kind === 'LEFTOVER' ? `${title} · sobras` : title}
      title={formatMealName(meal)}
      badge={
        <Badge size="lg" variant="filled" color="success" tt="none">
          Registrada
        </Badge>
      }
    >
      <Stack gap="3xs">
        {kindLine && (
          <Text size="sm" c="dimmed">
            {kindLine}
          </Text>
        )}
        <MealAuthor createdById={meal.createdById} />
      </Stack>
      {canLeaveLeftovers(meal) && (
        <Switch
          label="Quedaron sobras"
          description={
            leftover
              ? leftover.consumed
                ? 'Ya se comieron.'
                : `Vencen ${formatMealDayLabel(leftover.expiresOn, today)}. Te las sugerimos primero.`
              : `Te las sugerimos primero en los próximos ${MEAL_LEFTOVER_DAYS} días.`
          }
          checked={leftover !== null}
          disabled={saving || leftover?.consumed === true}
          onChange={event => onToggleLeftovers(event.currentTarget.checked)}
        />
      )}
      <Menu position="bottom-start" withinPortal>
        <Menu.Target>
          <Button variant="outline" leftSection={<PencilSimpleIcon size="1rem" />} disabled={saving}>
            Cambiar
          </Button>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Item leftSection={<ShuffleIcon size="1rem" />} onClick={onSuggest}>
            Sugerime otra
          </Menu.Item>
          <Menu.Item leftSection={<ListBulletsIcon size="1rem" />} onClick={onPick}>
            Elegir del catálogo
          </Menu.Item>
          <Menu.Item leftSection={<HamburgerIcon size="1rem" />} onClick={onOther}>
            Comimos otra cosa
          </Menu.Item>
          <Menu.Divider />
          <Menu.Item color="destructive" leftSection={<TrashIcon size="1rem" />} onClick={onDelete}>
            Borrar registro
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
    </NextMealCard>
  );
};
