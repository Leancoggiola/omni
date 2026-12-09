import { formatDaysSince, formatMealTurnWithArticle, MEAL_DISH_EFFORT_LABELS } from '@omni/shared/meals';
import { FONT_SIZE, SPACING } from '@omni/shared/theme';
import { MagnifyingGlassIcon } from 'phosphor-react-native';
import { useCallback, useState } from 'react';
import { YStack } from 'tamagui';

import { FormSheet, Paragraph, Spinner, TextField } from '@/shared/ui';

import { useMealsSheetSubmit } from '../hooks/useMealsSheetSubmit';
import { buildDishChoices } from '../utils/dishChoices';
import { daysSinceEaten, formatLeftoverExpiry } from '../utils/mealFormat';
import { MealsErrorBanner } from './MealsErrorBanner';
import { OptionRow } from './OptionRow';

import type { MealsSubmitResult } from '../utils/mealsSubmit';
import type { MealDish, MealLeftover, MealTurn } from '@omni/shared/meals';
import type { ReactNode } from 'react';

export type DishChoice =
  | { kind: 'DISH'; dishId: string; name: string }
  | { kind: 'LEFTOVER'; leftoverId: string; name: string };

type ChooseDishSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  turn: MealTurn;
  today: string;
  dishes: readonly MealDish[];
  leftovers: readonly MealLeftover[];
  onPick: (choice: DishChoice) => Promise<MealsSubmitResult>;
  onClosed?: () => void;
};

/** «Rápida · hace 9 días» o, sin esfuerzo, «Hace 9 días». */
function dishLine(dish: MealDish, turn: MealTurn): string {
  const since = formatDaysSince(daysSinceEaten(dish, turn.date));
  return dish.effort ? `${MEAL_DISH_EFFORT_LABELS[dish.effort]} · ${since.toLowerCase()}` : since;
}

/** Título de un grupo de opciones. */
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <YStack gap={SPACING['2xs']}>
      <Paragraph fontSize={FONT_SIZE.xs} fontWeight="700" color="dimmed" textTransform="uppercase" letterSpacing={0.5}>
        {title}
      </Paragraph>
      {children}
    </YStack>
  );
}

/**
 * «Elegir yo»: hoja con buscador y, en orden, las sobras pendientes, los platos aptos para el turno (del que hace
 * más que no comen al más reciente) y los que son solo del otro turno. Tocar una opción registra el turno igual que
 * «La elijo»; un error (409 del turno ya registrado, sobras que ya no están) queda en un banner arriba.
 */
export function ChooseDishSheet({
  open,
  onOpenChange,
  turn,
  today,
  dishes,
  leftovers,
  onPick,
  onClosed,
}: ChooseDishSheetProps) {
  const [query, setQuery] = useState('');
  const close = useCallback(() => onOpenChange(false), [onOpenChange]);
  const { submitting, error, run } = useMealsSheetSubmit(onPick, close);
  const choices = buildDishChoices(dishes, leftovers, turn, query);
  const empty = choices.leftovers.length + choices.forSlot.length + choices.otherSlot.length === 0;
  const pick = (choice: DishChoice) => (submitting ? undefined : () => void run(choice));

  return (
    <FormSheet open={open} onOpenChange={onOpenChange} title="Elegí el plato" busy={submitting} onClosed={onClosed}>
      <Paragraph color="dimmed" fontSize={FONT_SIZE.sm}>
        {`Para ${formatMealTurnWithArticle(turn, today)}`}
      </Paragraph>
      {error ? <MealsErrorBanner message={error.message} help={error.help} /> : null}
      <TextField
        label="Buscar plato"
        placeholder="Buscar..."
        leftSection={MagnifyingGlassIcon}
        value={query}
        onChangeText={setQuery}
        autoCorrect={false}
        returnKeyType="search"
      />
      {submitting ? <Spinner /> : null}
      {choices.leftovers.length > 0 ? (
        <Section title="Sobras">
          {choices.leftovers.map(leftover => (
            <OptionRow
              key={leftover.id}
              title={leftover.name}
              meta={`Sobras · ${formatLeftoverExpiry(leftover.expiresOn, today)}`}
              onPress={pick({ kind: 'LEFTOVER', leftoverId: leftover.id, name: leftover.name })}
            />
          ))}
        </Section>
      ) : null}
      {choices.forSlot.length > 0 ? (
        <Section title={turn.slot === 'LUNCH' ? 'Para el almuerzo' : 'Para la cena'}>
          {choices.forSlot.map(dish => (
            <OptionRow
              key={dish.id}
              title={dish.name}
              meta={dishLine(dish, turn)}
              onPress={pick({ kind: 'DISH', dishId: dish.id, name: dish.name })}
            />
          ))}
        </Section>
      ) : null}
      {choices.otherSlot.length > 0 ? (
        <Section title={choices.otherSlotTitle}>
          {choices.otherSlot.map(dish => (
            <OptionRow
              key={dish.id}
              title={dish.name}
              meta={dishLine(dish, turn)}
              onPress={pick({ kind: 'DISH', dishId: dish.id, name: dish.name })}
            />
          ))}
        </Section>
      ) : null}
      {empty ? (
        <Paragraph color="dimmed" fontSize={FONT_SIZE.md} textAlign="center">
          {query.trim() ? `No hay platos con «${query.trim()}»` : 'No hay platos para elegir'}
        </Paragraph>
      ) : null}
    </FormSheet>
  );
}
