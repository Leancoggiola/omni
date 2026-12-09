import { Link } from 'react-router-dom';
import { Anchor, Badge, Button, Group, Paper, Stack, Text, Title } from '@mantine/core';

import { ErrorState, LoadingState } from '@/shared/ui';

import { useMealsWidget } from '../hooks/useMealsWidget';
import { useToday } from '../hooks/useToday';

import type { Meal, MealSlot } from '@omni/shared/meals';
import type { FC } from 'react';

import { formatMealDayLabel, MEAL_DINNER_FROM_HOUR, nextMealTarget } from '@omni/shared/meals';
import { NAV_REGISTRY } from '@omni/shared/navigation';
import { SparkleIcon } from '@phosphor-icons/react';

const MEALS_PATH = NAV_REGISTRY.meals.path;

/** «cena de hoy», «almuerzo de mañana». */
function slotPhrase(date: string, slot: MealSlot, today: string): string {
  const label = formatMealDayLabel(date, today);
  const when = label.startsWith('el ') ? `del ${label.slice(3)}` : `de ${label}`;
  return `${slot === 'LUNCH' ? 'almuerzo' : 'cena'} ${when}`;
}

/** Nombre visible de una comida registrada. */
function mealName(meal: Meal): string {
  if (meal.kind === 'SKIPPED') return 'Salteada';
  return meal.kind === 'LEFTOVER' ? `${meal.name} (sobras)` : (meal.name ?? 'Sin nombre');
}

/**
 * Widget de Comidas en Inicio: el turno actual (antes de las 16 h el almuerzo, después la cena). Sin elegir muestra
 * las sobras pendientes y «Sugerime»; ya registrado, el plato y qué turno falta. El error ofrece reintentar.
 */
export const MealsCard: FC = () => {
  const today = useToday();
  const { days, leftovers, isLoading, error, mutate } = useMealsWidget();
  const slot: MealSlot = new Date().getHours() < MEAL_DINNER_FROM_HOUR ? 'LUNCH' : 'DINNER';
  const meals = days?.flatMap(day => day.meals) ?? [];
  const meal = meals.find(candidate => candidate.date === today && candidate.slot === slot);
  const next = nextMealTarget(meals, today, new Date().getHours());
  const leftover = leftovers?.[0];

  const renderBody = () => {
    if (error) return <ErrorState message="No pudimos cargar las comidas" onRetry={mutate} />;
    if (isLoading || !days) return <LoadingState variant="skeleton" rows={1} />;
    if (meal) {
      const nextPending = !meals.some(candidate => candidate.date === next.date && candidate.slot === next.slot);
      return (
        <Stack gap="xs">
          <Anchor component={Link} to={MEALS_PATH} fw={700} fz="lg" c="inherit">
            {mealName(meal)}
          </Anchor>
          {nextPending && (
            <Text size="xs" c="dimmed">
              {`${slotPhrase(next.date, next.slot, today).replace(/^./, char => char.toUpperCase())}: sin elegir`}
            </Text>
          )}
        </Stack>
      );
    }
    return (
      <Stack gap="sm">
        <Text size="sm">Todavía no eligieron.</Text>
        {leftover && (
          <Paper withBorder p="sm" bg="var(--mantine-color-surfaces-accent-light)">
            <Text size="sm" fw={700}>
              Hay sobras de {leftover.name}
            </Text>
            <Text size="xs" c="dimmed">
              Vencen {formatMealDayLabel(leftover.expiresOn, today)}
            </Text>
          </Paper>
        )}
        <Button component={Link} to={MEALS_PATH} leftSection={<SparkleIcon size="1rem" weight="bold" />}>
          Sugerime
        </Button>
      </Stack>
    );
  };

  return (
    <Paper component="section" p="xl" aria-labelledby="meals-card-title">
      <Stack gap="md">
        <Group justify="space-between" wrap="nowrap">
          <Title id="meals-card-title" order={2} fz="md" lh="1.5rem" fw={700}>
            Comidas · {slotPhrase(today, slot, today)}
          </Title>
          {meal ? (
            <Badge size="sm" variant="filled" color="success" tt="none">
              Registrada
            </Badge>
          ) : (
            <Anchor component={Link} to={MEALS_PATH} size="sm" fw={600}>
              Ver todo
            </Anchor>
          )}
        </Group>
        {renderBody()}
      </Stack>
    </Paper>
  );
};
