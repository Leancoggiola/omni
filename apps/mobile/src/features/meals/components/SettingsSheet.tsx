import {
  MEAL_LEFTOVER_DAYS,
  MEAL_REPEAT_WINDOW_DEFAULT_DAYS,
  MEAL_REPEAT_WINDOW_MAX_DAYS,
  MEAL_REPEAT_WINDOW_MIN_DAYS,
} from '@omni/shared/meals';
import { FONT_SIZE, SPACING } from '@omni/shared/theme';
import { MinusIcon, PlusIcon } from 'phosphor-react-native';
import { useCallback, useState } from 'react';
import { XStack, YStack } from 'tamagui';

import { Button, FormSheet, IconButton, Paragraph, SectionCard } from '@/shared/ui';

import { useMealsSheetSubmit } from '../hooks/useMealsSheetSubmit';
import { MealsErrorBanner } from './MealsErrorBanner';

import type { MealsSubmitResult } from '../utils/mealsSubmit';
import type { MealSettings } from '@omni/shared/meals';

type SettingsSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: MealSettings | undefined;
  onSubmit: (repeatWindowDays: number) => Promise<MealsSubmitResult>;
  onClosed?: () => void;
};

/**
 * Ajustes de sugerencias del hogar: «No repetir un plato durante» de 1 a 14 días con − y +, y el vencimiento de las
 * sobras, fijo (se muestra pero no se edita). «Guardar» queda deshabilitado sin cambios.
 */
export function SettingsSheet({ open, onOpenChange, settings, onSubmit, onClosed }: SettingsSheetProps) {
  const initial = settings?.repeatWindowDays ?? MEAL_REPEAT_WINDOW_DEFAULT_DAYS;
  const [days, setDays] = useState(initial);
  const close = useCallback(() => onOpenChange(false), [onOpenChange]);
  const { submitting, error, run } = useMealsSheetSubmit(onSubmit, close);
  const leftoverDays = settings?.leftoverDays ?? MEAL_LEFTOVER_DAYS;

  return (
    <FormSheet open={open} onOpenChange={onOpenChange} title="Sugerencias" busy={submitting} onClosed={onClosed}>
      <Paragraph color="dimmed" fontSize={FONT_SIZE.sm}>
        Vale para todo el hogar
      </Paragraph>
      {error ? <MealsErrorBanner message={error.message} help={error.help} /> : null}
      <SectionCard>
        <YStack gap={SPACING.sm}>
          <Paragraph fontSize={FONT_SIZE.lg} fontWeight="600">
            No repetir un plato durante
          </Paragraph>
          <XStack alignItems="center" justifyContent="space-between">
            <IconButton
              icon={MinusIcon}
              variant="light"
              accessibilityLabel="Un día menos"
              disabled={days <= MEAL_REPEAT_WINDOW_MIN_DAYS}
              onPress={() => setDays(current => Math.max(MEAL_REPEAT_WINDOW_MIN_DAYS, current - 1))}
            />
            <Paragraph fontSize={FONT_SIZE.xl} fontWeight="700" accessibilityLiveRegion="polite">
              {days === 1 ? '1 día' : `${days} días`}
            </Paragraph>
            <IconButton
              icon={PlusIcon}
              variant="light"
              accessibilityLabel="Un día más"
              disabled={days >= MEAL_REPEAT_WINDOW_MAX_DAYS}
              onPress={() => setDays(current => Math.min(MEAL_REPEAT_WINDOW_MAX_DAYS, current + 1))}
            />
          </XStack>
          <Paragraph fontSize={FONT_SIZE.sm} color="dimmed">
            {`Entre ${MEAL_REPEAT_WINDOW_MIN_DAYS} y ${MEAL_REPEAT_WINDOW_MAX_DAYS} días. Si no alcanza, se sugiere el que hace más que no comen.`}
          </Paragraph>
        </YStack>
      </SectionCard>
      <SectionCard>
        <YStack gap={SPACING['3xs']}>
          <Paragraph fontSize={FONT_SIZE.lg} fontWeight="600">
            {`Las sobras vencen a los ${leftoverDays} días`}
          </Paragraph>
          <Paragraph fontSize={FONT_SIZE.sm} color="dimmed">
            Fijo, para no guardarlas de más.
          </Paragraph>
        </YStack>
      </SectionCard>
      <Button fullWidth size="lg" loading={submitting} disabled={days === initial} onPress={() => void run(days)}>
        Guardar
      </Button>
    </FormSheet>
  );
}
