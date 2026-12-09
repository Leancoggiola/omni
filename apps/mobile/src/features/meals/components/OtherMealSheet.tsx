import { formatMealTurn, MEAL_NAME_MAX, normalizeDishName } from '@omni/shared/meals';
import { FONT_SIZE, SPACING } from '@omni/shared/theme';
import { useCallback, useState } from 'react';
import { YStack } from 'tamagui';

import { Button, FormSheet, Paragraph, Switch, TextField } from '@/shared/ui';

import { useMealOtherNames } from '../hooks/useMealOtherNames';
import { useMealsSheetSubmit } from '../hooks/useMealsSheetSubmit';
import { MealsErrorBanner } from './MealsErrorBanner';
import { OptionRow } from './OptionRow';

import type { MealsSubmitResult } from '../utils/mealsSubmit';
import type { MealTurn } from '@omni/shared/meals';

export type OtherMealValues = { name: string; isCheat: boolean };

type OtherMealSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  turn: MealTurn;
  today: string;
  onSubmit: (values: OtherMealValues) => Promise<MealsSubmitResult>;
  onClosed?: () => void;
};

/**
 * «Comimos otra cosa»: texto libre (1 a 60) que autocompleta con lo que el hogar cargó antes como otra cosa (no con
 * el catálogo) y «Fue cheat meal». Nunca entra al catálogo ni se sugiere.
 */
export function OtherMealSheet({ open, onOpenChange, turn, today, onSubmit, onClosed }: OtherMealSheetProps) {
  const [name, setName] = useState('');
  const [isCheat, setIsCheat] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const close = useCallback(() => onOpenChange(false), [onOpenChange]);
  const { submitting, error, run } = useMealsSheetSubmit(onSubmit, close);
  const { names } = useMealOtherNames(name);
  const typed = normalizeDishName(name);
  const suggestions = names.filter(option => normalizeDishName(option) !== typed);

  const handleSubmit = async () => {
    if (submitting) return;
    if (name.trim() === '') {
      setNameError('Contá qué comieron');
      return;
    }
    await run({ name: name.trim(), isCheat });
  };

  return (
    <FormSheet open={open} onOpenChange={onOpenChange} title="Comimos otra cosa" busy={submitting} onClosed={onClosed}>
      <Paragraph color="dimmed" fontSize={FONT_SIZE.sm}>
        {`${formatMealTurn(turn, today)} · no entra al catálogo`}
      </Paragraph>
      {error ? <MealsErrorBanner message={error.message} help={error.help} /> : null}
      <TextField
        label="¿Qué comieron?"
        required
        description={`${name.length}/${MEAL_NAME_MAX}`}
        placeholder="Ej: Hamburguesas"
        maxLength={MEAL_NAME_MAX}
        value={name}
        onChangeText={(text: string) => {
          setName(text);
          setNameError(null);
        }}
        error={nameError ?? undefined}
        returnKeyType="done"
      />
      {suggestions.length > 0 ? (
        <YStack gap={SPACING['3xs']}>
          {suggestions.map(option => (
            <OptionRow key={option} title={option} onPress={() => setName(option)} />
          ))}
        </YStack>
      ) : null}
      <Switch
        checked={isCheat}
        onCheckedChange={setIsCheat}
        label="Fue cheat meal"
        description="Queda marcada en el historial."
      />
      <Button fullWidth size="lg" loading={submitting} onPress={() => void handleSubmit()}>
        Registrar
      </Button>
    </FormSheet>
  );
}
