import { formatMealTurn, MEAL_REPEAT_WINDOW_DEFAULT_DAYS, MEAL_SLOT_LABELS, nextOpenMeal } from '@omni/shared/meals';
import { SPACING } from '@omni/shared/theme';
import {
  ForkKnifeIcon,
  ListBulletsIcon,
  MagnifyingGlassIcon,
  PencilSimpleIcon,
  PlusIcon,
  TrashIcon,
} from 'phosphor-react-native';
import { useState } from 'react';
import { ScrollView } from 'react-native';
import { YStack } from 'tamagui';

import {
  actionSheet,
  Button,
  EmptyState,
  ErrorState,
  getErrorMessage,
  LoadingState,
  notifyError,
  notifySuccess,
  usePullToRefresh,
} from '@/shared/ui';

import { useMealAuthor } from '../hooks/useMealAuthor';
import { useMealEntries } from '../hooks/useMealEntries';
import { useMealMenu } from '../hooks/useMealMenu';
import { useMealSuggestion } from '../hooks/useMealSuggestion';
import { fitsSlot } from '../utils/mealFormat';
import { mealSavedMessage, mealSkippedMessage, TODAY_CONFLICT_HELP } from '../utils/mealMessages';
import { FirstUseState } from './FirstUseState';
import { MealsErrorBanner } from './MealsErrorBanner';
import { QuickActions } from './QuickActions';
import { DecideCard, LeftoverCard, RegisteredCard, SuggestionCard } from './TodayCards';
import { TodaySummary } from './TodaySummary';

import type { useMealsActions } from '../hooks/useMealsActions';
import type { OpenMealsSheet } from '../utils/mealsSheet';
import type {
  Meal,
  MealContentPayload,
  MealDish,
  MealLeftover,
  MealSettings,
  MealSlot,
  MealTurn,
} from '@omni/shared/meals';

type ChangeAction = 'suggest' | 'choose' | 'other' | 'delete';

type TodayViewProps = {
  today: string;
  hour: number;
  dishes: MealDish[] | undefined;
  leftovers: MealLeftover[] | undefined;
  settings: MealSettings | undefined;
  pinned: MealTurn | null;
  onPin: (turn: MealTurn | null) => void;
  replacing: Meal | null;
  onReplacingChange: (meal: Meal | null) => void;
  actions: ReturnType<typeof useMealsActions>;
  openSheet: OpenMealsSheet;
  onShowCatalog: () => void;
  onShowHistory: () => void;
};

const turnKey = (turn: MealTurn) => `${turn.date}|${turn.slot}`;

/**
 * Hoy: la próxima comida (turno por la hora del dispositivo; si ya está registrado, el siguiente) o el turno que quedó
 * fijo al registrar (`pinned`). Arriba van las sobras pendientes, después la tarjeta principal (decidir, sugerencia o
 * lo registrado), los accesos rápidos y el resumen de hoy. Registrar es un solo paso; un 409 (la otra persona registró
 * antes) queda en un banner con el mensaje de la API y la pantalla muestra lo que cargó; un error de red avisa en un
 * toast y la sugerencia queda para reintentar. Saltear no confirma: avanza al turno siguiente.
 */
export function TodayView({
  today,
  hour,
  dishes,
  leftovers,
  settings,
  pinned,
  onPin,
  replacing,
  onReplacingChange,
  actions,
  openSheet,
  onShowCatalog,
  onShowHistory,
}: TodayViewProps) {
  const { days, error, isLoading, mutate } = useMealEntries();
  const authorOf = useMealAuthor();
  const openMealMenu = useMealMenu(today, actions, openSheet);
  const [saving, setSaving] = useState(false);
  const [leftoverBusy, setLeftoverBusy] = useState(false);
  const [conflict, setConflict] = useState<string | null>(null);
  const [dismissedLeftovers, setDismissedLeftovers] = useState<string | null>(null);
  const refreshControl = usePullToRefresh(mutate);

  const meals = days?.flatMap(day => day.meals) ?? [];
  const turn = pinned ?? nextOpenMeal(today, hour, meals);
  const meal = meals.find(candidate => candidate.date === turn.date && candidate.slot === turn.slot);
  const round = useMealSuggestion(turn);
  const repeatWindowDays = settings?.repeatWindowDays ?? MEAL_REPEAT_WINDOW_DEFAULT_DAYS;
  const target = replacing ?? meal ?? null;
  const usableLeftovers = (leftovers ?? []).filter(
    leftover => leftover.cookedOn <= turn.date && leftover.expiresOn >= turn.date
  );

  const changeSlot = (slot: MealSlot) => {
    onPin({ date: turn.date, slot });
    onReplacingChange(null);
    setConflict(null);
  };

  const register = async (content: MealContentPayload, detail: string) => {
    if (saving) return;
    setSaving(true);
    setConflict(null);
    try {
      const result = await actions.saveMeal(turn, content, target, TODAY_CONFLICT_HELP);
      if (result.status === 'error') {
        if (result.help) {
          setConflict(`${result.message}\n${result.help}`);
          onReplacingChange(null);
          round.reset();
        } else {
          notifyError(result.message);
        }
        return;
      }
      round.reset();
      onReplacingChange(null);
      if (content.kind === 'SKIPPED') {
        onPin(null);
        notifySuccess(mealSkippedMessage(turn.slot));
      } else {
        onPin(turn);
        notifySuccess(mealSavedMessage(turn.slot, detail));
      }
    } finally {
      setSaving(false);
    }
  };

  const suggest = async (skipIds: string[] = []) => {
    setConflict(null);
    try {
      await round.suggest(skipIds);
    } catch (err) {
      notifyError(getErrorMessage(err, 'No pudimos traer una sugerencia. Revisá tu conexión y probá de nuevo.'));
    }
  };

  const another = async () => {
    try {
      await round.another();
    } catch (err) {
      notifyError(getErrorMessage(err, 'No pudimos traer una sugerencia. Revisá tu conexión y probá de nuevo.'));
    }
  };

  const toggleLeftovers = async (on: boolean) => {
    if (!meal || leftoverBusy) return;
    setLeftoverBusy(true);
    try {
      await actions.setLeftovers(meal, on);
    } finally {
      setLeftoverBusy(false);
    }
  };

  const openChange = async () => {
    if (!meal) return;
    const choice = await actionSheet<ChangeAction>({
      title: formatMealTurn(meal, today),
      options: [
        { value: 'suggest', label: 'Sugerime otra', icon: MagnifyingGlassIcon },
        { value: 'choose', label: 'Elegir del catálogo', icon: ListBulletsIcon },
        { value: 'other', label: 'Comimos otra cosa', icon: PencilSimpleIcon },
        { value: 'delete', label: 'Borrar registro', icon: TrashIcon, destructive: true },
      ],
    });
    if (choice === 'suggest') {
      onReplacingChange(meal);
      await suggest(meal.dishId ? [meal.dishId] : []);
    }
    if (choice === 'choose') openSheet({ kind: 'choose', turn, replacing: meal });
    if (choice === 'other') openSheet({ kind: 'other', turn, replacing: meal });
    if (choice === 'delete') {
      const deleted = await actions.deleteMeal(meal);
      if (deleted) onPin(turn);
    }
  };

  const failed = !days && Boolean(error);
  const catalogEmpty = dishes !== undefined && dishes.length === 0;
  const hasDishesForSlot = (dishes ?? []).some(dish => !dish.pausedAt && fitsSlot(dish, turn.slot));
  const showLeftovers =
    !meal && !replacing && !round.pick && usableLeftovers.length > 0 && dismissedLeftovers !== turnKey(turn);
  const slotName = turn.slot === 'LUNCH' ? 'el almuerzo' : 'la cena';

  const renderMain = () => {
    if (meal && !replacing) {
      return (
        <RegisteredCard
          meal={meal}
          today={today}
          author={authorOf(meal)}
          leftoverBusy={leftoverBusy}
          onLeftoversChange={on => void toggleLeftovers(on)}
          onChange={() => void openChange()}
        />
      );
    }
    if (round.pick) {
      const pick = round.pick;
      return (
        <SuggestionCard
          turn={turn}
          pick={pick}
          discarded={round.discarded}
          exhausted={round.exhausted}
          repeatWindowDays={repeatWindowDays}
          saving={saving}
          loading={round.loading}
          onChoose={() => void register({ kind: 'DISH', dishId: pick.dish.id }, pick.dish.name)}
          onAnother={() => void another()}
          onRestart={() => void suggest(replacing?.dishId ? [replacing.dishId] : [])}
          onPickMyself={() => openSheet({ kind: 'choose', turn, replacing: target })}
        />
      );
    }
    if (catalogEmpty) {
      return (
        <FirstUseState
          onTypicals={() => openSheet({ kind: 'typicals' })}
          onAddDish={() => openSheet({ kind: 'dish' })}
          onOther={() => openSheet({ kind: 'other', turn, replacing: target })}
        />
      );
    }
    if ((dishes && !hasDishesForSlot) || round.noDishes) {
      return (
        <EmptyState
          icon={ForkKnifeIcon}
          title={`No hay platos para ${slotName}`}
          description={`Los que tienen son solo de ${turn.slot === 'LUNCH' ? 'cena' : 'almuerzo'} o están pausados. Agregá uno o cambiá el turno de alguno.`}
          action={
            <YStack gap={SPACING.sm} alignSelf="stretch">
              <Button fullWidth leftSection={PlusIcon} onPress={() => openSheet({ kind: 'dish' })}>
                Agregar plato
              </Button>
              <Button fullWidth variant="outline" onPress={onShowCatalog}>
                Ver catálogo
              </Button>
            </YStack>
          }
        />
      );
    }
    return (
      <DecideCard
        turn={turn}
        today={today}
        repeatWindowDays={repeatWindowDays}
        primary={!showLeftovers}
        loading={round.loading}
        onSlotChange={changeSlot}
        onSuggest={() => void suggest(replacing?.dishId ? [replacing.dishId] : [])}
      />
    );
  };

  if (failed) {
    return <ErrorState message="No pudimos cargar las comidas" onRetry={() => void mutate()} />;
  }
  if (isLoading || !days || !dishes) {
    return <LoadingState variant="skeleton" rows={4} />;
  }

  const firstLeftover = usableLeftovers[0];

  return (
    <ScrollView
      refreshControl={refreshControl}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ gap: SPACING.md, paddingBottom: SPACING.xl }}
    >
      {conflict ? <MealsErrorBanner message={conflict} /> : null}
      {showLeftovers && firstLeftover ? (
        <LeftoverCard
          leftovers={usableLeftovers}
          today={today}
          saving={saving}
          onEat={() =>
            void register({ kind: 'LEFTOVER', leftoverId: firstLeftover.id }, `Sobras de ${firstLeftover.name}`)
          }
          onDismiss={() => setDismissedLeftovers(turnKey(turn))}
        />
      ) : null}
      {renderMain()}
      {catalogEmpty ? null : (
        <QuickActions
          slot={turn.slot}
          disabled={saving}
          onPickMyself={() => openSheet({ kind: 'choose', turn, replacing: target })}
          onOther={() => openSheet({ kind: 'other', turn, replacing: target })}
          onSkip={() => void register({ kind: 'SKIPPED' }, MEAL_SLOT_LABELS[turn.slot])}
          onHistory={onShowHistory}
        />
      )}
      <TodaySummary today={today} meals={meals} authorOf={authorOf} onMealPress={item => void openMealMenu(item)} />
    </ScrollView>
  );
}
