import { FC, useState } from 'react';
import { Button, Center, Stack } from '@mantine/core';

import { EmptyState, ErrorState, LoadingState, notifySuccess } from '@/shared/ui';

import { useMealActions } from '../../hooks/useMealActions';
import { useMealClock } from '../../hooks/useMealClock';
import { useMealDishes } from '../../hooks/useMealDishes';
import { useMealEntries } from '../../hooks/useMealEntries';
import { useMealEntryMutations } from '../../hooks/useMealEntryMutations';
import { historyDays } from '../../utils/mealDays';
import { toMealContent } from '../../utils/mealForm';
import { MealsHeader } from '../MealsHeader';
import { HistoryDayCard } from './HistoryDayCard';
import { MealFormModal } from './MealFormModal';

import type { MealFormValues } from '../../utils/mealForm';
import type { CreateMealPayload, Meal, MealSlot } from '@omni/shared/meals';

import { MEAL_HISTORY_PAGE_DAYS } from '@omni/shared/meals';
import { ClockCounterClockwiseIcon, PlusIcon } from '@phosphor-icons/react';

type MealModal = { date: string; slot: MealSlot; meal?: Meal } | null;

interface HistoryPageProps {
  page: number;
  today: string;
  saving: boolean;
  onLoad: (date: string, slot: MealSlot) => void;
  onEdit: (meal: Meal) => void;
  onToggleLeftovers: (meal: Meal, left: boolean) => void;
  onDelete: (meal: Meal) => void;
}

/** Una página de «Ver más» (10 días con comidas), con su propia carga y error. */
const HistoryPage: FC<HistoryPageProps> = ({ page, today, ...cardProps }) => {
  const { days, isLoading, error, mutate } = useMealEntries(page);
  if (error) return <ErrorState message="No pudimos cargar más comidas" onRetry={() => mutate()} />;
  if (isLoading || !days) return <LoadingState variant="skeleton" rows={3} />;

  return (
    <>
      {historyDays([days], page === 1 ? today : null).map(day => (
        <HistoryDayCard key={day.date} day={day} today={today} {...cardProps} />
      ))}
    </>
  );
};

/**
 * Historial por día, del más nuevo al más viejo, con «Ver más» de a 10 días. Cada comida se cambia (misma hoja, con
 * fecha y turno fijos), marca o desmarca sobras y se borra; un turno vacío se carga desde su fila o con «Cargar
 * comida pasada».
 */
export const HistoryView: FC = () => {
  const { today } = useMealClock();
  const { total, days, isLoading, error, mutate } = useMealEntries(1);
  const { dishes } = useMealDishes();
  const { createMeal, replaceMeal, setLeftovers } = useMealEntryMutations();
  const { removeMeal, toggleLeftovers, saving } = useMealActions(today);
  const [pages, setPages] = useState(1);
  const [modal, setModal] = useState<MealModal>(null);

  const handleSubmit = async (values: MealFormValues) => {
    const content = toMealContent(values);
    const existing = modal?.meal;
    const saved = existing
      ? await replaceMeal(existing.id, content)
      : await createMeal({ date: values.date, slot: values.slot, ...content } as CreateMealPayload);
    const wantsLeftovers = values.choice === 'DISH' && values.leftovers;
    if (values.choice === 'DISH' && wantsLeftovers !== (saved.leftover !== null)) {
      await setLeftovers(saved.id, wantsLeftovers);
    }
    notifySuccess(existing ? 'Comida actualizada' : 'Comida cargada');
    setModal(null);
  };

  const cardProps = {
    today,
    saving,
    onLoad: (date: string, slot: MealSlot) => setModal({ date, slot }),
    onEdit: (meal: Meal) => setModal({ date: meal.date, slot: meal.slot, meal }),
    onToggleLeftovers: (meal: Meal, left: boolean) => void toggleLeftovers(meal, left),
    onDelete: (meal: Meal) => void removeMeal(meal),
  };

  const renderContent = () => {
    if (error) return <ErrorState message="No pudimos cargar el historial" onRetry={() => mutate()} />;
    if (isLoading || !days) return <LoadingState variant="skeleton" rows={4} />;
    if (total === 0) {
      return (
        <EmptyState
          icon={<ClockCounterClockwiseIcon />}
          title="Todavía no hay comidas"
          description="Lo que elijan en Hoy aparece acá. También podés cargar comidas pasadas."
        />
      );
    }

    return (
      <Stack gap="md">
        {Array.from({ length: pages }, (_, index) => (
          <HistoryPage key={index + 1} page={index + 1} {...cardProps} />
        ))}
        {(total ?? 0) > pages * MEAL_HISTORY_PAGE_DAYS && (
          <Center>
            <Button variant="subtle" onClick={() => setPages(current => current + 1)}>
              Ver más
            </Button>
          </Center>
        )}
      </Stack>
    );
  };

  return (
    <Stack gap="lg">
      <MealsHeader
        tab="history"
        subtitle="Lo que comieron, del más nuevo al más viejo"
        actions={
          <Button
            variant="outline"
            leftSection={<PlusIcon size="1rem" weight="bold" />}
            onClick={() => setModal({ date: today, slot: 'LUNCH' })}
          >
            Cargar comida pasada
          </Button>
        }
      />
      {renderContent()}
      <MealFormModal
        key={modal ? `${modal.date}|${modal.slot}|${modal.meal?.id ?? 'new'}` : 'closed'}
        opened={modal !== null}
        onClose={() => setModal(null)}
        today={today}
        date={modal?.date ?? today}
        slot={modal?.slot ?? 'LUNCH'}
        meal={modal?.meal}
        dishes={dishes ?? []}
        onSubmit={handleSubmit}
      />
    </Stack>
  );
};
