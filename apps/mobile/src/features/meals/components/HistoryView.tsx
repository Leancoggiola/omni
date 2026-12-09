import { MEAL_SLOT_LABELS, MEAL_SLOTS } from '@omni/shared/meals';
import { SPACING } from '@omni/shared/theme';
import { ClockCounterClockwiseIcon, PlusIcon } from 'phosphor-react-native';
import { useCallback } from 'react';
import { FlatList, type ListRenderItem } from 'react-native';
import { YStack } from 'tamagui';

import { Button, EmptyState, ErrorState, LoadingState, SectionCard, usePullToRefresh } from '@/shared/ui';

import { useMealAuthor } from '../hooks/useMealAuthor';
import { useMealHistory } from '../hooks/useMealHistory';
import { useMealMenu } from '../hooks/useMealMenu';
import { formatHistoryDay } from '../utils/mealFormat';
import { MealSlotRow } from './MealSlotRow';
import { Overline } from './Overline';

import type { useMealsActions } from '../hooks/useMealsActions';
import type { OpenMealsSheet } from '../utils/mealsSheet';
import type { MealDay } from '@omni/shared/meals';

type HistoryViewProps = {
  today: string;
  actions: ReturnType<typeof useMealsActions>;
  openSheet: OpenMealsSheet;
};

/** Separador entre días del historial. */
function Separator() {
  return <YStack height={SPACING.sm} />;
}

/**
 * Historial por día, del más nuevo al más viejo, siempre con almuerzo y cena: lo registrado con sus badges y quién
 * lo cargó (tocarlo abre Cambiar, sobras y Borrar) o «Sin registrar» con «Cargar». «Cargar comida pasada» arriba y
 * «Ver más» trae 10 días más.
 */
export function HistoryView({ today, actions, openSheet }: HistoryViewProps) {
  const { days, hasMore, isLoading, isLoadingMore, error, loadMore, mutate } = useMealHistory();
  const authorOf = useMealAuthor();
  const openMealMenu = useMealMenu(today, actions, openSheet);
  const refreshControl = usePullToRefresh(mutate);

  const renderItem = useCallback<ListRenderItem<MealDay>>(
    ({ item }) => (
      <SectionCard>
        <YStack gap={SPACING['2xs']} accessibilityLabel={formatHistoryDay(item.date, today)}>
          <Overline>{formatHistoryDay(item.date, today)}</Overline>
          {MEAL_SLOTS.map(slot => {
            const meal = item.meals.find(candidate => candidate.slot === slot);
            return (
              <MealSlotRow
                key={slot}
                slotLabel={MEAL_SLOT_LABELS[slot]}
                meal={meal}
                author={meal ? authorOf(meal) : null}
                showBadges
                onPress={entry => void openMealMenu(entry)}
                onLoad={() => openSheet({ kind: 'meal', turn: { date: item.date, slot } })}
              />
            );
          })}
        </YStack>
      </SectionCard>
    ),
    [authorOf, openMealMenu, openSheet, today]
  );

  if (!days && error) return <ErrorState message="No pudimos cargar las comidas" onRetry={() => void mutate()} />;
  if (isLoading || !days) return <LoadingState variant="skeleton" rows={4} />;

  return (
    <FlatList
      data={days}
      keyExtractor={item => item.date}
      renderItem={renderItem}
      ItemSeparatorComponent={Separator}
      refreshControl={refreshControl}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: SPACING.xl }}
      ListHeaderComponent={
        <YStack paddingBottom={SPACING.sm}>
          <Button fullWidth variant="outline" leftSection={PlusIcon} onPress={() => openSheet({ kind: 'meal' })}>
            Cargar comida pasada
          </Button>
        </YStack>
      }
      ListEmptyComponent={
        <EmptyState
          icon={ClockCounterClockwiseIcon}
          title="Todavía no hay comidas"
          description="Lo que elijan en Hoy aparece acá. También podés cargar comidas pasadas."
        />
      }
      ListFooterComponent={
        error ? (
          <ErrorState message="No pudimos cargar más comidas" onRetry={loadMore} compact />
        ) : hasMore ? (
          <YStack paddingTop={SPACING.sm}>
            <Button fullWidth variant="subtle" loading={isLoadingMore} onPress={loadMore}>
              Ver más
            </Button>
          </YStack>
        ) : undefined
      }
    />
  );
}
