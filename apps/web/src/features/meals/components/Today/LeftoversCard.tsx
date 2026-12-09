import { FC } from 'react';
import { Button, Group, Paper, Stack, Text, ThemeIcon } from '@mantine/core';

import type { MealLeftover } from '@omni/shared/meals';

import { formatMealDayLabel } from '@omni/shared/meals';
import { BowlFoodIcon } from '@phosphor-icons/react';

interface LeftoversCardProps {
  leftovers: readonly MealLeftover[];
  today: string;
  saving: boolean;
  onEat: (leftover: MealLeftover) => void;
  onDismiss: () => void;
}

/**
 * Sobras pendientes del turno: la que vence primero con «Comer sobras» (el primario de la pantalla) y «Ahora no», que
 * las oculta solo para este turno; las demás, en una línea.
 */
export const LeftoversCard: FC<LeftoversCardProps> = ({ leftovers, today, saving, onEat, onDismiss }) => {
  const [first, ...rest] = leftovers;
  if (!first) return null;

  return (
    <Paper
      component="section"
      p="lg"
      aria-labelledby="meals-leftovers-title"
      bg="var(--mantine-color-surfaces-accent-light)"
    >
      <Stack gap="md">
        <Group gap="md" wrap="nowrap" align="flex-start">
          <ThemeIcon variant="light" color="terracotta" size="2.75rem" radius="lg" aria-hidden>
            <BowlFoodIcon size="1.375rem" />
          </ThemeIcon>
          <Stack gap="3xs" miw={0}>
            <Text id="meals-leftovers-title" fw={700}>
              Tenés sobras de {first.name}
            </Text>
            <Text size="sm" c="dimmed">
              Cocinadas {formatMealDayLabel(first.cookedOn, today)} · vencen{' '}
              {formatMealDayLabel(first.expiresOn, today)}
            </Text>
          </Stack>
        </Group>
        <Group grow gap="sm">
          <Button leftSection={<BowlFoodIcon size="1rem" />} loading={saving} onClick={() => onEat(first)}>
            Comer sobras
          </Button>
          <Button variant="subtle" onClick={onDismiss}>
            Ahora no
          </Button>
        </Group>
        {rest.length > 0 && (
          <Text size="sm">
            También quedan sobras de{' '}
            {rest
              .map(leftover => `${leftover.name} (vencen ${formatMealDayLabel(leftover.expiresOn, today)})`)
              .join(', ')}
            .
          </Text>
        )}
      </Stack>
    </Paper>
  );
};
