import { FC } from 'react';
import { SegmentedControl } from '@mantine/core';

import type { MealSlot } from '@omni/shared/meals';

const SLOT_OPTIONS = [
  { value: 'LUNCH', label: 'Almuerzo' },
  { value: 'DINNER', label: 'Cena' },
];

/** Cambia el turno a mano, solo para esta pantalla. */
export const SlotSwitch: FC<{ slot: MealSlot; onChange: (slot: MealSlot) => void }> = ({ slot, onChange }) => (
  <SegmentedControl
    fullWidth
    aria-label="Turno"
    data={SLOT_OPTIONS}
    value={slot}
    onChange={value => onChange(value as MealSlot)}
  />
);
