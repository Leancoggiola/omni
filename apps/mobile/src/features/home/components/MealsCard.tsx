import {
  formatMealDayLabel,
  formatMealTurn,
  mealSlotForHour,
  MEAL_SLOT_LABELS,
  nextOpenMeal,
} from '@omni/shared/meals';
import { FONT_SIZE, SPACING } from '@omni/shared/theme';
import { useRouter } from 'expo-router';
import { SparkleIcon } from 'phosphor-react-native';
import { Pressable } from 'react-native';
import { XStack, YStack } from 'tamagui';

import { Badge, Button, ErrorState, LoadingState, Paragraph, SectionCard, Title } from '@/shared/ui';

import { useMealsToday } from '../hooks/useMealsToday';
import { useToday } from '../hooks/useToday';

/** «Mañana: almuerzo sin elegir»: el próximo turno abierto, si es otro que el que se muestra. */
function nextLine(date: string, slot: 'LUNCH' | 'DINNER', today: string): string {
  const day = formatMealDayLabel(date, today);
  return `${day.charAt(0).toUpperCase()}${day.slice(1)}: ${MEAL_SLOT_LABELS[slot].toLowerCase()} sin elegir`;
}

/**
 * Widget de Comidas en Inicio: el turno de la hora (almuerzo antes de las 16 h, cena después). Sin registrar dice
 * «Sin elegir», avisa si hay sobras y lleva a Comidas con «Sugerime»; registrado muestra el plato y qué falta. El
 * error de SWR ofrece reintentar y nunca se muestra como vacío.
 */
export function MealsCard() {
  const router = useRouter();
  const today = useToday();
  const { meals, leftovers, isLoading, error, retry } = useMealsToday();
  const goToMeals = () => router.navigate('/meals');
  const turn = { date: today, slot: mealSlotForHour(new Date().getHours()) };
  const meal = meals?.find(candidate => candidate.date === turn.date && candidate.slot === turn.slot);
  const next = meals ? nextOpenMeal(today, new Date().getHours(), meals) : null;
  const nextIsOpen = next && !meals?.some(candidate => candidate.date === next.date && candidate.slot === next.slot);
  const leftover = leftovers[0];

  return (
    <SectionCard>
      <XStack alignItems="center" justifyContent="space-between" gap={SPACING.sm}>
        <Title order={4} fontWeight="600" flexShrink={1}>
          {`Comidas · ${formatMealTurn(turn, today).toLowerCase()}`}
        </Title>
        {meals && !error ? (
          <Badge color={meal ? 'success' : 'dimmed'}>{meal ? 'Registrada' : 'Sin elegir'}</Badge>
        ) : null}
      </XStack>

      {error && !meals ? (
        <ErrorState message="No se pudieron cargar las comidas" onRetry={() => void retry()} compact />
      ) : isLoading || !meals ? (
        <LoadingState variant="skeleton" rows={2} compact />
      ) : meal ? (
        <Pressable
          onPress={goToMeals}
          accessibilityRole="link"
          accessibilityLabel={`${meal.name ?? 'Salteada'}. Ir a Comidas`}
        >
          <YStack gap={SPACING['2xs']}>
            <Paragraph fontSize={FONT_SIZE.lg} fontWeight="700">
              {meal.kind === 'SKIPPED' ? 'Salteada' : (meal.name ?? '')}
            </Paragraph>
            {nextIsOpen && next ? (
              <Paragraph fontSize={FONT_SIZE.sm} color="dimmed">
                {nextLine(next.date, next.slot, today)}
              </Paragraph>
            ) : null}
          </YStack>
        </Pressable>
      ) : (
        <YStack gap={SPACING.sm}>
          <Paragraph fontSize={FONT_SIZE.md} color="dimmed">
            Todavía no eligieron.
          </Paragraph>
          {leftover ? (
            <YStack gap={SPACING['3xs']}>
              <Paragraph fontSize={FONT_SIZE.md} fontWeight="600">
                {`Hay sobras de ${leftover.name}`}
              </Paragraph>
              <Paragraph fontSize={FONT_SIZE.sm} color="dimmed">
                {`Vencen ${formatMealDayLabel(leftover.expiresOn, today)}`}
              </Paragraph>
            </YStack>
          ) : null}
          <Button fullWidth leftSection={SparkleIcon} onPress={goToMeals}>
            Sugerime
          </Button>
        </YStack>
      )}
    </SectionCard>
  );
}
