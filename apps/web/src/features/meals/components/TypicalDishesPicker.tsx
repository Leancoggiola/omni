import { FC, useState } from 'react';
import { Button, Chip, Group, Stack, Text } from '@mantine/core';

import { TYPICAL_DISHES } from '@omni/shared/meals';

interface TypicalDishesPickerProps {
  saving: boolean;
  onSubmit: (names: string[]) => Promise<void>;
  onAddManual?: () => void;
}

/** Los 12 platos típicos como chips de selección múltiple; entran como «Almuerzo y cena», sin esfuerzo, en un POST. */
export const TypicalDishesPicker: FC<TypicalDishesPickerProps> = ({ saving, onSubmit, onAddManual }) => {
  const [selected, setSelected] = useState<string[]>([]);

  return (
    <Stack gap="md">
      <Text size="sm" c="dimmed">
        Entran como «Almuerzo y cena», sin esfuerzo. Los podés editar después.
      </Text>
      <Chip.Group multiple value={selected} onChange={setSelected}>
        <Group gap="xs" role="group" aria-label="Platos típicos">
          {TYPICAL_DISHES.map(name => (
            <Chip key={name} value={name} variant="outline">
              {name}
            </Chip>
          ))}
        </Group>
      </Chip.Group>
      <Group gap="sm" justify="flex-end">
        {onAddManual && (
          <Button variant="outline" onClick={onAddManual}>
            Agregar uno a mano
          </Button>
        )}
        <Button loading={saving} disabled={selected.length === 0} onClick={() => void onSubmit(selected)}>
          {selected.length === 1 ? 'Agregar 1 plato' : `Agregar ${selected.length} platos`}
        </Button>
      </Group>
    </Stack>
  );
};
