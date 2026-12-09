import { FC, useMemo, useState } from 'react';
import { Button, Group, Modal, ScrollArea, Stack, Text, TextInput, UnstyledButton } from '@mantine/core';

import { daysSince, formatDaysAgo } from '../utils/mealFormat';

import type { MealDish, MealLeftover, MealSlot } from '@omni/shared/meals';

import { formatMealDayLabel, MEAL_DISH_EFFORT_LABELS, MEAL_SLOT_LABELS, normalizeDishName } from '@omni/shared/meals';
import { MagnifyingGlassIcon } from '@phosphor-icons/react';

interface PickDishModalProps {
  opened: boolean;
  onClose: () => void;
  subtitle: string;
  slot: MealSlot;
  today: string;
  dishes: readonly MealDish[];
  leftovers: readonly MealLeftover[];
  busy: boolean;
  onPickDish: (dish: MealDish) => void;
  onPickLeftover: (leftover: MealLeftover) => void;
}

interface OptionProps {
  name: string;
  meta: string;
  disabled: boolean;
  onClick: () => void;
}

const Option: FC<OptionProps> = ({ name, meta, disabled, onClick }) => (
  <UnstyledButton
    onClick={onClick}
    disabled={disabled}
    p="sm"
    aria-label={name}
    style={{ borderRadius: 'var(--mantine-radius-md)', border: '1px solid var(--mantine-color-border-subtle)' }}
  >
    <Text fw={600} size="sm">
      {name}
    </Text>
    <Text size="xs" c="dimmed">
      {meta}
    </Text>
  </UnstyledButton>
);

/** Aptos para el turno de más viejo a más nuevo (los nunca comidos primero). */
function byOldest(a: MealDish, b: MealDish): number {
  if (a.lastEatenOn === b.lastEatenOn) return 0;
  if (a.lastEatenOn === null) return -1;
  if (b.lastEatenOn === null) return 1;
  return a.lastEatenOn.localeCompare(b.lastEatenOn);
}

/**
 * «Elegir yo»: buscador, primero las sobras pendientes, después los platos aptos para el turno del que hace más que
 * no comen al más reciente y al final los que son solo del otro turno. Los pausados no aparecen. Tocar uno registra.
 */
export const PickDishModal: FC<PickDishModalProps> = ({
  opened,
  onClose,
  subtitle,
  slot,
  today,
  dishes,
  leftovers,
  busy,
  onPickDish,
  onPickLeftover,
}) => {
  const [query, setQuery] = useState('');
  const normalized = normalizeDishName(query);
  const matches = (name: string) => !normalized || normalizeDishName(name).includes(normalized);

  const { fit, other } = useMemo(() => {
    const active = dishes.filter(dish => dish.pausedAt === null);
    return {
      fit: active.filter(dish => dish.slot === slot || dish.slot === 'BOTH').sort(byOldest),
      other: active.filter(dish => dish.slot !== slot && dish.slot !== 'BOTH').sort(byOldest),
    };
  }, [dishes, slot]);

  const meta = (dish: MealDish) =>
    [dish.effort ? MEAL_DISH_EFFORT_LABELS[dish.effort] : null, formatDaysAgo(daysSince(dish.lastEatenOn, today))]
      .filter(Boolean)
      .join(' · ');

  const shownLeftovers = leftovers.filter(leftover => matches(leftover.name));
  const shownFit = fit.filter(dish => matches(dish.name));
  const shownOther = other.filter(dish => matches(dish.name));
  const otherSlot: MealSlot = slot === 'LUNCH' ? 'DINNER' : 'LUNCH';
  const empty = shownLeftovers.length + shownFit.length + shownOther.length === 0;

  return (
    <Modal opened={opened} onClose={onClose} title="Elegí el plato" centered size="md">
      <Stack gap="md">
        <Text size="sm" c="dimmed">
          {subtitle}
        </Text>
        <TextInput
          aria-label="Buscar plato"
          placeholder="Buscar plato"
          leftSection={<MagnifyingGlassIcon size="1rem" />}
          value={query}
          onChange={event => setQuery(event.currentTarget.value)}
          data-autofocus
        />
        <ScrollArea.Autosize mah="24rem">
          <Stack gap="xs">
            {shownLeftovers.length > 0 && (
              <Text size="xs" fw={700} tt="uppercase" c="dimmed">
                Sobras
              </Text>
            )}
            {shownLeftovers.map(leftover => (
              <Option
                key={leftover.id}
                name={leftover.name}
                meta={`Sobras · vencen ${formatMealDayLabel(leftover.expiresOn, today)}`}
                disabled={busy}
                onClick={() => onPickLeftover(leftover)}
              />
            ))}
            {shownFit.length > 0 && (
              <Text size="xs" fw={700} tt="uppercase" c="dimmed">
                Para {slot === 'LUNCH' ? 'el almuerzo' : 'la cena'}
              </Text>
            )}
            {shownFit.map(dish => (
              <Option
                key={dish.id}
                name={dish.name}
                meta={meta(dish)}
                disabled={busy}
                onClick={() => onPickDish(dish)}
              />
            ))}
            {shownOther.length > 0 && (
              <Text size="xs" fw={700} tt="uppercase" c="dimmed">
                Solo {MEAL_SLOT_LABELS[otherSlot].toLowerCase()}
              </Text>
            )}
            {shownOther.map(dish => (
              <Option
                key={dish.id}
                name={dish.name}
                meta={meta(dish)}
                disabled={busy}
                onClick={() => onPickDish(dish)}
              />
            ))}
            {empty && (
              <Text size="sm" c="dimmed" ta="center" py="md">
                {query ? `No hay platos con «${query.trim()}»` : 'Todavía no hay platos en el catálogo'}
              </Text>
            )}
          </Stack>
        </ScrollArea.Autosize>
        <Group justify="flex-end">
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
};
