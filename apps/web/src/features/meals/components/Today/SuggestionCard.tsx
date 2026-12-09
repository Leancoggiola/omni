import { FC } from 'react';
import { Alert, Badge, Button, Group, Stack, Text } from '@mantine/core';

import { formatDaysAgo, formatSlotNoun } from '../../utils/mealFormat';
import { NextMealCard } from './NextMealCard';

import type { MealSlot, MealSuggestionEmptyReason, MealSuggestionPick } from '@omni/shared/meals';

import { MEAL_DISH_EFFORT_LABELS } from '@omni/shared/meals';
import { ArrowsClockwiseIcon, CheckIcon, ListBulletsIcon, ShuffleIcon } from '@phosphor-icons/react';

interface SuggestionCardProps {
  pick: MealSuggestionPick;
  reason: MealSuggestionEmptyReason | null;
  slot: MealSlot;
  repeatWindowDays: number;
  loading: boolean;
  saving: boolean;
  onChoose: () => void;
  onNext: () => void;
  onRestart: () => void;
  onPick: () => void;
}

/** Por qué se sugiere: nunca comido, el que hace más que no comen (catálogo corto) o hace cuántos días. */
function suggestionWhy(pick: MealSuggestionPick): string {
  if (pick.daysSinceLastEaten === null) return 'Todavía no lo comieron.';
  if (pick.fallback) return 'Es el plato que hace más que no comen.';
  return `Hace ${pick.daysSinceLastEaten} días que no la comen.`;
}

/**
 * El plato sorteado con «La elijo», «Otra» y «Elegir yo». Si «Otra» agotó el catálogo queda el último con el aviso
 * y «Empezar de nuevo»; si la ventana de días dejó todo afuera, avisa que el catálogo es corto.
 */
export const SuggestionCard: FC<SuggestionCardProps> = ({
  pick,
  reason,
  slot,
  repeatWindowDays,
  loading,
  saving,
  onChoose,
  onNext,
  onRestart,
  onPick,
}) => {
  const exhausted = reason === 'EXHAUSTED';

  return (
    <NextMealCard
      overline={`Sugerencia para ${formatSlotNoun(slot)}`}
      title={pick.dish.name}
      badge={
        <Badge size="lg" variant="light" color={pick.daysSinceLastEaten === null ? 'brand' : 'gray'} tt="none">
          {formatDaysAgo(pick.daysSinceLastEaten)}
        </Badge>
      }
    >
      {pick.dish.effort && (
        <Group gap="xs">
          <Badge variant="light" color="brand" tt="none">
            {MEAL_DISH_EFFORT_LABELS[pick.dish.effort]}
          </Badge>
        </Group>
      )}
      <Text size="sm" c="dimmed">
        {suggestionWhy(pick)}
      </Text>
      {exhausted && (
        <Alert color="info" title="No quedan más opciones">
          Ya viste todos los platos para {formatSlotNoun(slot)}. Elegí uno o empezá de nuevo.
        </Alert>
      )}
      {!exhausted && pick.fallback && (
        <Alert color="info" title="Catálogo corto">
          Todos los platos para {formatSlotNoun(slot)} se comieron en los últimos {repeatWindowDays} días.
        </Alert>
      )}
      <Stack gap="sm">
        <Button size="lg" leftSection={<CheckIcon size="1rem" weight="bold" />} loading={saving} onClick={onChoose}>
          La elijo
        </Button>
        <Group grow gap="sm">
          {exhausted ? (
            <Button
              variant="outline"
              leftSection={<ArrowsClockwiseIcon size="1rem" />}
              loading={loading}
              onClick={onRestart}
            >
              Empezar de nuevo
            </Button>
          ) : (
            <Button variant="outline" leftSection={<ShuffleIcon size="1rem" />} loading={loading} onClick={onNext}>
              Otra
            </Button>
          )}
          <Button variant="subtle" leftSection={<ListBulletsIcon size="1rem" />} onClick={onPick}>
            Elegir yo
          </Button>
        </Group>
      </Stack>
    </NextMealCard>
  );
};
