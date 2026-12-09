import { FC } from 'react';
import { Button, Divider, Group, Menu, Paper, Stack, Text, UnstyledButton } from '@mantine/core';

import { Overline } from '@/shared/ui';

import { canLeaveLeftovers, formatHistoryDay, formatMealName, formatSlotPhrase } from '../../utils/mealFormat';
import { MealAuthor } from '../MealAuthor';
import { MealBadges } from '../MealBadges';

import type { Meal, MealDay, MealSlot } from '@omni/shared/meals';

import { MEAL_SLOT_LABELS, MEAL_SLOTS } from '@omni/shared/meals';
import { BowlFoodIcon, CaretRightIcon, PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react';

interface HistoryDayCardProps {
  day: MealDay;
  today: string;
  saving: boolean;
  onLoad: (date: string, slot: MealSlot) => void;
  onEdit: (meal: Meal) => void;
  onToggleLeftovers: (meal: Meal, left: boolean) => void;
  onDelete: (meal: Meal) => void;
}

interface MealRowProps extends Omit<HistoryDayCardProps, 'day' | 'onLoad'> {
  meal: Meal;
}

/** Una comida registrada; tocarla abre sus acciones (cambiar, sobras, borrar). */
const MealRow: FC<MealRowProps> = ({ meal, today, saving, onEdit, onToggleLeftovers, onDelete }) => (
  <Menu position="bottom-end" withinPortal>
    <Menu.Target>
      <UnstyledButton aria-label={`Opciones de ${formatSlotPhrase(meal.date, meal.slot, today)}`} disabled={saving}>
        <Group gap="md" wrap="nowrap" align="flex-start">
          <Text size="sm" c="dimmed" w="5rem">
            {MEAL_SLOT_LABELS[meal.slot]}
          </Text>
          <Stack gap="3xs" flex={1} miw={0}>
            <Text size="sm" fw={600}>
              {formatMealName(meal)}
            </Text>
            <MealBadges meal={meal} />
            <MealAuthor createdById={meal.createdById} />
          </Stack>
          <CaretRightIcon size="1rem" color="var(--mantine-color-dimmed)" aria-hidden />
        </Group>
      </UnstyledButton>
    </Menu.Target>
    <Menu.Dropdown>
      <Menu.Label>{formatSlotPhrase(meal.date, meal.slot, today).replace(/^(el|la) /, '')}</Menu.Label>
      <Menu.Item leftSection={<PencilSimpleIcon size="1rem" />} onClick={() => onEdit(meal)}>
        Cambiar lo que comieron
      </Menu.Item>
      {canLeaveLeftovers(meal) && (
        <Menu.Item
          leftSection={<BowlFoodIcon size="1rem" />}
          disabled={meal.leftover?.consumed === true}
          onClick={() => onToggleLeftovers(meal, !meal.leftover)}
        >
          {meal.leftover ? 'Ya no quedan sobras' : 'Quedaron sobras'}
        </Menu.Item>
      )}
      <Menu.Divider />
      <Menu.Item color="destructive" leftSection={<TrashIcon size="1rem" />} onClick={() => onDelete(meal)}>
        Borrar
      </Menu.Item>
    </Menu.Dropdown>
  </Menu>
);

/** Un día del historial, siempre con las dos filas: un turno vacío dice «Sin registrar» con «Cargar». */
export const HistoryDayCard: FC<HistoryDayCardProps> = ({ day, onLoad, ...rowProps }) => {
  const label = formatHistoryDay(day.date, rowProps.today);

  return (
    <Paper component="section" p="lg" aria-label={label}>
      <Stack gap="sm">
        <Overline>{label}</Overline>
        {MEAL_SLOTS.map((slot, index) => {
          const meal = day.meals.find(candidate => candidate.slot === slot);
          return (
            <Stack key={slot} gap="sm">
              {index > 0 && <Divider />}
              {meal ? (
                <MealRow meal={meal} {...rowProps} />
              ) : (
                <Group gap="md" wrap="nowrap">
                  <Text size="sm" c="dimmed" w="5rem">
                    {MEAL_SLOT_LABELS[slot]}
                  </Text>
                  <Text size="sm" c="dimmed" flex={1}>
                    Sin registrar
                  </Text>
                  <Button
                    size="xs"
                    variant="subtle"
                    aria-label={`Cargar ${formatSlotPhrase(day.date, slot, rowProps.today)}`}
                    onClick={() => onLoad(day.date, slot)}
                  >
                    Cargar
                  </Button>
                </Group>
              )}
            </Stack>
          );
        })}
      </Stack>
    </Paper>
  );
};
