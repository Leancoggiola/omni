import { FC } from 'react';
import { Link } from 'react-router-dom';
import { Anchor, Divider, Group, Paper, Stack, Text } from '@mantine/core';

import { Overline } from '@/shared/ui';

import { findMeal } from '../../utils/mealDays';
import { formatMealName, formatWeekdayDate } from '../../utils/mealFormat';
import { MealAuthor } from '../MealAuthor';
import { MEALS_TAB_PATHS } from '../MealsHeader';

import type { MealDay } from '@omni/shared/meals';

import { addDaysToIsoDate, MEAL_SLOT_LABELS, MEAL_SLOTS } from '@omni/shared/meals';

/** Lo de hoy, turno por turno, y una línea con lo de ayer. */
export const TodaySummary: FC<{ days: readonly MealDay[]; today: string }> = ({ days, today }) => {
  const yesterday = addDaysToIsoDate(today, -1);
  const yesterdayLine = MEAL_SLOTS.map(slot => {
    const meal = findMeal(days, yesterday, slot);
    return `${MEAL_SLOT_LABELS[slot]}: ${meal ? formatMealName(meal) : 'sin registrar'}`;
  }).join(' · ');

  return (
    <Stack gap="md">
      <Paper component="section" p="lg" aria-label={`Hoy, ${formatWeekdayDate(today)}`}>
        <Stack gap="sm">
          <Overline>Hoy, {formatWeekdayDate(today)}</Overline>
          {MEAL_SLOTS.map((slot, index) => {
            const meal = findMeal(days, today, slot);
            return (
              <Stack key={slot} gap="sm">
                {index > 0 && <Divider />}
                <Group gap="md" wrap="nowrap" align="flex-start">
                  <Text size="sm" c="dimmed" w="5rem">
                    {MEAL_SLOT_LABELS[slot]}
                  </Text>
                  <Stack gap="3xs" miw={0}>
                    <Text size="sm" fw={meal ? 600 : 400} c={meal ? undefined : 'dimmed'}>
                      {meal ? formatMealName(meal) : 'Sin registrar'}
                    </Text>
                    {meal && <MealAuthor createdById={meal.createdById} />}
                  </Stack>
                </Group>
              </Stack>
            );
          })}
        </Stack>
      </Paper>
      <Paper component="section" p="lg" aria-label={`Ayer, ${formatWeekdayDate(yesterday)}`}>
        <Stack gap="xs">
          <Overline>Ayer, {formatWeekdayDate(yesterday)}</Overline>
          <Text size="sm">{yesterdayLine}</Text>
          <Anchor component={Link} to={MEALS_TAB_PATHS.history} size="sm" fw={600}>
            Ver historial
          </Anchor>
        </Stack>
      </Paper>
    </Stack>
  );
};
