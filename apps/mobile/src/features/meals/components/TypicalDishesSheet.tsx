import { TYPICAL_DISHES } from '@omni/shared/meals';
import { FONT_SIZE, SPACING } from '@omni/shared/theme';
import { useCallback, useState } from 'react';
import { XStack } from 'tamagui';

import { Button, FormSheet, Paragraph } from '@/shared/ui';

import { useMealsSheetSubmit } from '../hooks/useMealsSheetSubmit';
import { MealChip } from './MealChip';
import { MealsErrorBanner } from './MealsErrorBanner';

import type { MealsSubmitResult } from '../utils/mealsSubmit';

type TypicalDishesSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (names: string[]) => Promise<MealsSubmitResult>;
  onClosed?: () => void;
};

/** Primer uso: los 12 platos típicos en chips de selección múltiple; entran juntos en un solo POST (`dishes/bulk`). */
export function TypicalDishesSheet({ open, onOpenChange, onSubmit, onClosed }: TypicalDishesSheetProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const close = useCallback(() => onOpenChange(false), [onOpenChange]);
  const { submitting, error, run } = useMealsSheetSubmit(onSubmit, close);

  const toggle = (name: string) =>
    setSelected(current => (current.includes(name) ? current.filter(item => item !== name) : [...current, name]));

  return (
    <FormSheet open={open} onOpenChange={onOpenChange} title="Platos típicos" busy={submitting} onClosed={onClosed}>
      <Paragraph color="dimmed" fontSize={FONT_SIZE.sm}>
        Tocá los que cocinan seguido
      </Paragraph>
      {error ? <MealsErrorBanner message={error.message} help={error.help} /> : null}
      <XStack flexWrap="wrap" gap={SPACING.xs}>
        {TYPICAL_DISHES.map(name => (
          <MealChip key={name} label={name} selected={selected.includes(name)} onPress={() => toggle(name)} />
        ))}
      </XStack>
      <Paragraph fontSize={FONT_SIZE.sm} color="dimmed">
        Entran como «Almuerzo y cena», sin esfuerzo. Los podés editar después.
      </Paragraph>
      <Button
        fullWidth
        size="lg"
        loading={submitting}
        disabled={selected.length === 0}
        onPress={() => void run(TYPICAL_DISHES.filter(name => selected.includes(name)))}
      >
        {selected.length === 1 ? 'Agregar 1 plato' : `Agregar ${selected.length} platos`}
      </Button>
    </FormSheet>
  );
}
