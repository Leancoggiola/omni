import { formatMealDate, MEAL_SLOT_LABELS, MEAL_SLOTS } from '@omni/shared/meals';
import { SPACING } from '@omni/shared/theme';
import { YStack } from 'tamagui';

import { SectionCard } from '@/shared/ui';

import { MealSlotRow } from './MealSlotRow';
import { Overline } from './Overline';

import type { Meal } from '@omni/shared/meals';

type TodaySummaryProps = {
  today: string;
  meals: readonly Meal[];
  authorOf: (meal: Meal) => string | null;
  onMealPress: (meal: Meal) => void;
};

/** Resumen de hoy: almuerzo y cena, con lo registrado (tocable, abre sus acciones) o «Sin registrar». */
export function TodaySummary({ today, meals, authorOf, onMealPress }: TodaySummaryProps) {
  return (
    <SectionCard>
      <YStack gap={SPACING['2xs']} accessibilityLabel={`Hoy, ${formatMealDate(today)}`}>
        <Overline>{`Hoy, ${formatMealDate(today)}`}</Overline>
        {MEAL_SLOTS.map(slot => {
          const meal = meals.find(candidate => candidate.date === today && candidate.slot === slot);
          return (
            <MealSlotRow
              key={slot}
              slotLabel={MEAL_SLOT_LABELS[slot]}
              meal={meal}
              author={meal ? authorOf(meal) : null}
              onPress={onMealPress}
            />
          );
        })}
      </YStack>
    </SectionCard>
  );
}
