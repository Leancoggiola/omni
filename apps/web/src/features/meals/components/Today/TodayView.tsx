import { FC, useMemo, useState } from 'react';
import { Alert, Grid, Stack, Text } from '@mantine/core';

import { ErrorState, getErrorMessage, LoadingState, notifyError, notifySuccess } from '@/shared/ui';

import { useMealActions } from '../../hooks/useMealActions';
import { useMealClock } from '../../hooks/useMealClock';
import { useMealDishes } from '../../hooks/useMealDishes';
import { useMealDishMutations } from '../../hooks/useMealDishMutations';
import { useMealEntries } from '../../hooks/useMealEntries';
import { useMealLeftovers } from '../../hooks/useMealLeftovers';
import { useMealSettings } from '../../hooks/useMealSettings';
import { useMealSuggestion } from '../../hooks/useMealSuggestion';
import { findMeal, flattenMeals } from '../../utils/mealDays';
import { capitalize, formatSlotNoun, formatTargetTitle, formatWeekdayDate } from '../../utils/mealFormat';
import { DishFormModal } from '../DishFormModal';
import { MealsHeader } from '../MealsHeader';
import { OtherMealModal } from '../OtherMealModal';
import { PickDishModal } from '../PickDishModal';
import { TypicalDishesPicker } from '../TypicalDishesPicker';
import { LeftoversCard } from './LeftoversCard';
import { NextMealCard } from './NextMealCard';
import { PromptCard } from './PromptCard';
import { QuickActions } from './QuickActions';
import { RegisteredMealCard } from './RegisteredMealCard';
import { SuggestionCard } from './SuggestionCard';
import { TodaySummary } from './TodaySummary';

import type {
  CreateMealDishPayload,
  MealContentPayload,
  MealDish,
  MealLeftover,
  MealSlot,
  MealTarget,
} from '@omni/shared/meals';

import { MEAL_REPEAT_WINDOW_DEFAULT_DAYS, nextMealTarget } from '@omni/shared/meals';

type TodayModal = 'pick' | 'other' | 'dish' | null;

/** Sobras que se pueden comer en el turno: cocinadas antes y no vencidas en esa fecha. */
function leftoversFor(leftovers: readonly MealLeftover[], target: MealTarget): MealLeftover[] {
  return leftovers.filter(
    leftover =>
      leftover.expiresOn >= target.date &&
      (leftover.cookedOn < target.date || (leftover.cookedOn === target.date && target.slot === 'DINNER'))
  );
}

/**
 * Hoy: la próxima comida (antes de las 16 h el almuerzo, después la cena, saltando lo ya registrado) con el sorteo,
 * las sobras primero, los accesos rápidos y el resumen de hoy y ayer. El turno queda fijo después de registrar o de
 * cambiarlo a mano, así se ve lo que se acaba de cargar; al volver a entrar se calcula de nuevo. Registrar sobre un
 * turno con comida la reemplaza (PUT). Un 409 se muestra en banner con el mensaje de la API.
 */
export const TodayView: FC = () => {
  const { today, hour } = useMealClock();
  const { days, isLoading, error, mutate: retryEntries } = useMealEntries(1);
  const { dishes, isLoading: dishesLoading, error: dishesError, mutate: retryDishes } = useMealDishes();
  const { leftovers, error: leftoversError, mutate: retryLeftovers } = useMealLeftovers();
  const { settings } = useMealSettings();
  const { createDish, createDishesBulk } = useMealDishMutations();
  const actions = useMealActions(today);

  const [pinned, setPinned] = useState<MealTarget | null>(null);
  const [dismissedFor, setDismissedFor] = useState<string | null>(null);
  const [modal, setModal] = useState<TodayModal>(null);
  const [addingTypical, setAddingTypical] = useState(false);

  const autoTarget = useMemo(() => nextMealTarget(flattenMeals(days), today, hour), [days, today, hour]);
  const target = pinned && pinned.date >= today ? pinned : autoTarget;
  const targetKey = `${target.date}|${target.slot}`;
  const meal = findMeal(days, target.date, target.slot);
  const suggestion = useMealSuggestion(target);
  const title = formatTargetTitle(target, today);
  const repeatWindowDays = settings?.repeatWindowDays ?? MEAL_REPEAT_WINDOW_DEFAULT_DAYS;

  const allDishes = dishes ?? [];
  const hasDishesForSlot = allDishes.some(
    dish => dish.pausedAt === null && (dish.slot === target.slot || dish.slot === 'BOTH')
  );
  const slotLeftovers = meal ? [] : leftoversFor(leftovers ?? [], target);
  const showLeftovers = slotLeftovers.length > 0 && dismissedFor !== targetKey;

  const register = async (content: MealContentPayload) => {
    const result = await actions.register(target, content, meal);
    if (!result) return;
    setPinned(target);
    suggestion.clear();
    setModal(null);
  };

  const runSuggest = async (request: () => Promise<void>) => {
    try {
      await request();
    } catch (err) {
      notifyError(getErrorMessage(err, 'No pudimos sugerirte un plato'));
    }
  };

  const handleSlotChange = (slot: MealSlot) => setPinned({ date: target.date, slot });

  const handleAddDish = async (payload: CreateMealDishPayload) => {
    await createDish(payload);
    notifySuccess(`Plato agregado: ${payload.name}`);
    setModal(null);
  };

  const handleTypical = async (names: string[]) => {
    setAddingTypical(true);
    try {
      const created = await createDishesBulk(names);
      notifySuccess(
        `Agregaste ${created.length} ${created.length === 1 ? 'plato' : 'platos'}. Ya te podemos sugerir qué comer.`
      );
    } catch (err) {
      notifyError(getErrorMessage(err, 'No se pudieron agregar los platos'));
    } finally {
      setAddingTypical(false);
    }
  };

  const retry = () => Promise.all([retryEntries(), retryDishes(), retryLeftovers()]);

  const renderHero = () => {
    if (meal && !suggestion.active) {
      return (
        <RegisteredMealCard
          meal={meal}
          title={title}
          today={today}
          saving={actions.saving}
          onSuggest={() => void runSuggest(suggestion.suggest)}
          onPick={() => setModal('pick')}
          onOther={() => setModal('other')}
          onDelete={() => void actions.removeMeal(meal)}
          onToggleLeftovers={left => void actions.toggleLeftovers(meal, left)}
        />
      );
    }
    if (allDishes.length === 0) {
      return (
        <NextMealCard overline="Todavía no hay platos" title="Tocá los que cocinan seguido">
          <TypicalDishesPicker saving={addingTypical} onSubmit={handleTypical} onAddManual={() => setModal('dish')} />
        </NextMealCard>
      );
    }
    if (suggestion.pick) {
      return (
        <SuggestionCard
          pick={suggestion.pick}
          reason={suggestion.reason}
          slot={target.slot}
          repeatWindowDays={repeatWindowDays}
          loading={suggestion.loading}
          saving={actions.saving}
          onChoose={() => void register({ kind: 'DISH', dishId: suggestion.pick!.dish.id })}
          onNext={() => void runSuggest(suggestion.next)}
          onRestart={() => void runSuggest(suggestion.suggest)}
          onPick={() => setModal('pick')}
        />
      );
    }
    return (
      <PromptCard
        title={title}
        slot={target.slot}
        repeatWindowDays={repeatWindowDays}
        hasDishesForSlot={hasDishesForSlot && suggestion.reason !== 'NO_DISHES'}
        secondary={showLeftovers}
        loading={suggestion.loading}
        onSlotChange={handleSlotChange}
        onSuggest={() => void runSuggest(suggestion.suggest)}
        onAddDish={() => setModal('dish')}
      />
    );
  };

  const renderContent = () => {
    if (error || dishesError || leftoversError) {
      return <ErrorState message="No pudimos cargar las comidas" onRetry={retry} />;
    }
    if (isLoading || dishesLoading || !days || !dishes) return <LoadingState variant="skeleton" rows={4} />;

    return (
      <Grid gap="lg">
        <Grid.Col span={{ base: 12, md: 7 }}>
          <Stack gap="md">
            {renderHero()}
            <QuickActions
              skipLabel={`Saltear ${formatSlotNoun(target.slot)}`}
              disabled={actions.saving}
              onPick={() => setModal('pick')}
              onOther={() => setModal('other')}
              onSkip={() => void register({ kind: 'SKIPPED' })}
            />
          </Stack>
        </Grid.Col>
        <Grid.Col span={{ base: 12, md: 5 }}>
          <Stack gap="md">
            {showLeftovers && (
              <LeftoversCard
                leftovers={slotLeftovers}
                today={today}
                saving={actions.saving}
                onEat={leftover => void register({ kind: 'LEFTOVER', leftoverId: leftover.id })}
                onDismiss={() => setDismissedFor(targetKey)}
              />
            )}
            <TodaySummary days={days} today={today} />
          </Stack>
        </Grid.Col>
      </Grid>
    );
  };

  return (
    <Stack gap="lg">
      <MealsHeader
        tab="today"
        subtitle={`${capitalize(formatWeekdayDate(today))} · lo que eligen se comparte con tu hogar`}
      />
      {actions.conflict && (
        <Alert color="destructive" withCloseButton onClose={actions.clearConflict} title={actions.conflict}>
          <Text size="sm">La cargaron desde otro dispositivo. Si querés otra cosa, tocá Cambiar.</Text>
        </Alert>
      )}
      {renderContent()}

      <PickDishModal
        opened={modal === 'pick'}
        onClose={() => setModal(null)}
        subtitle={`Para ${formatTargetTitle(target, today).toLowerCase()}`}
        slot={target.slot}
        today={today}
        dishes={allDishes}
        leftovers={slotLeftovers}
        busy={actions.saving}
        onPickDish={(dish: MealDish) => void register({ kind: 'DISH', dishId: dish.id })}
        onPickLeftover={leftover => void register({ kind: 'LEFTOVER', leftoverId: leftover.id })}
      />
      <OtherMealModal
        opened={modal === 'other'}
        onClose={() => setModal(null)}
        subtitle={title}
        onSubmit={values => register({ kind: 'OTHER', ...values })}
      />
      <DishFormModal
        opened={modal === 'dish'}
        onClose={() => setModal(null)}
        dishes={allDishes}
        onSubmit={handleAddDish}
      />
    </Stack>
  );
};
