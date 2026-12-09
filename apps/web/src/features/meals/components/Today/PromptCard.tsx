import { FC } from 'react';
import { Link } from 'react-router-dom';
import { Button, Group, Stack, Text } from '@mantine/core';

import { formatSlotNoun } from '../../utils/mealFormat';
import { MEALS_TAB_PATHS } from '../MealsHeader';
import { NextMealCard } from './NextMealCard';
import { SlotSwitch } from './SlotSwitch';

import type { MealSlot } from '@omni/shared/meals';

import { PlusIcon, SparkleIcon } from '@phosphor-icons/react';

interface PromptCardProps {
  title: string;
  slot: MealSlot;
  repeatWindowDays: number;
  hasDishesForSlot: boolean;
  secondary: boolean;
  loading: boolean;
  onSlotChange: (slot: MealSlot) => void;
  onSuggest: () => void;
  onAddDish: () => void;
}

/**
 * «Próxima comida» sin registrar: el turno (con el segmentado para cambiarlo) y «Sugerime», que pasa a outline si hay
 * sobras (un solo primario). Sin platos activos para el turno muestra cómo agregarlos en lugar del sorteo.
 */
export const PromptCard: FC<PromptCardProps> = ({
  title,
  slot,
  repeatWindowDays,
  hasDishesForSlot,
  secondary,
  loading,
  onSlotChange,
  onSuggest,
  onAddDish,
}) => (
  <NextMealCard overline="Próxima comida" title={title}>
    <SlotSwitch slot={slot} onChange={onSlotChange} />
    {hasDishesForSlot ? (
      <>
        <Text size="sm" c="dimmed">
          Omni elige un plato del catálogo que no hayan comido en los últimos {repeatWindowDays} días.
        </Text>
        <Button
          size="lg"
          variant={secondary ? 'outline' : 'filled'}
          leftSection={<SparkleIcon size="1rem" weight="bold" />}
          loading={loading}
          onClick={onSuggest}
        >
          Sugerime
        </Button>
      </>
    ) : (
      <Stack gap="sm">
        <Text fw={700}>No hay platos para {formatSlotNoun(slot)}</Text>
        <Text size="sm" c="dimmed">
          Los que tienen son solo de {slot === 'LUNCH' ? 'cena' : 'almuerzo'} o están pausados. Agregá uno o cambiá el
          turno de alguno.
        </Text>
        <Group grow gap="sm">
          <Button leftSection={<PlusIcon size="1rem" />} onClick={onAddDish}>
            Agregar plato
          </Button>
          <Button variant="outline" component={Link} to={MEALS_TAB_PATHS.catalog}>
            Ver catálogo
          </Button>
        </Group>
      </Stack>
    )}
  </NextMealCard>
);
