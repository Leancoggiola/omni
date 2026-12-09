import { formatMealDate } from '@omni/shared/meals';
import { SPACING } from '@omni/shared/theme';
import { useRouter } from 'expo-router';
import { GearIcon } from 'phosphor-react-native';
import { useCallback, useRef, useState } from 'react';
import { YStack } from 'tamagui';

import { useRevalidateOnFocus } from '@/shared/navigation';
import { IconButton, notifyError, Screen, ScreenHeader, SegmentedControl, useSheetNotice } from '@/shared/ui';

import { CatalogView } from './components/CatalogView';
import { ChooseDishSheet } from './components/ChooseDishSheet';
import { DishFormSheet } from './components/DishFormSheet';
import { HistoryView } from './components/HistoryView';
import { MealFormSheet } from './components/MealFormSheet';
import { OtherMealSheet } from './components/OtherMealSheet';
import { SettingsSheet } from './components/SettingsSheet';
import { TodayView } from './components/TodayView';
import { TypicalDishesSheet } from './components/TypicalDishesSheet';
import { useMealDishes } from './hooks/useMealDishes';
import { useMealLeftovers } from './hooks/useMealLeftovers';
import { useMealsActions } from './hooks/useMealsActions';
import { useMealsClock } from './hooks/useMealsClock';
import { useMealSettings } from './hooks/useMealSettings';
import { useMealsMutations } from './hooks/useMealsMutations';
import { capitalize, mealDisplayName } from './utils/mealFormat';
import { mealSavedMessage, mealSkippedMessage, mealTakenHelp } from './utils/mealMessages';
import { isConflict, isNotFound, toSubmitError } from './utils/mealsSubmit';

import type { DishChoice } from './components/ChooseDishSheet';
import type { MealFormValues } from './components/MealFormSheet';
import type { OtherMealValues } from './components/OtherMealSheet';
import type { MealsSheet, MealsSheetRequest, MealsTab } from './utils/mealsSheet';
import type { MealsSubmitResult } from './utils/mealsSubmit';
import type { CreateMealDishPayload, Meal, MealDish, MealTurn } from '@omni/shared/meals';

const TABS = [
  { value: 'today', label: 'Hoy' },
  { value: 'catalog', label: 'Catálogo' },
  { value: 'history', label: 'Historial' },
] as const;

/** «8 platos · 1 pausado»: subtítulo del catálogo. */
function catalogSubtitle(dishes: readonly MealDish[] | undefined): string {
  if (!dishes) return 'Los platos del hogar';
  if (dishes.length === 0) return 'Arranquemos por el catálogo';
  const paused = dishes.filter(dish => dish.pausedAt).length;
  const total = dishes.length === 1 ? '1 plato' : `${dishes.length} platos`;
  if (paused === 0) return total;
  return `${total} · ${paused === 1 ? '1 pausado' : `${paused} pausados`}`;
}

/**
 * Comidas («¿Qué comemos?», ruta de stack `/meals` que se abre desde «Más»): tabs internas Hoy, Catálogo e
 * Historial, y las hojas que comparten (elegir, otra cosa, plato, ajustes, típicos y cargar o cambiar una comida).
 * Las hojas viven acá para abrirse desde cualquier tab; el turno que Hoy deja fijo después de registrar (`pinned`) y
 * el registro que se está cambiando (`replacing`) también, porque las hojas los usan al guardar. Revalida al volver a
 * enfocar la pantalla (además del foco de la app que ya hace SWR): lo que cargó la otra persona aparece enseguida.
 */
export function MealsScreen() {
  const router = useRouter();
  const [tab, setTab] = useState<MealsTab>('today');
  const [sheet, setSheet] = useState<MealsSheet | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [pinned, setPinned] = useState<MealTurn | null>(null);
  const [replacing, setReplacing] = useState<Meal | null>(null);
  const { today, hour } = useMealsClock();
  const { dishes } = useMealDishes();
  const { leftovers } = useMealLeftovers();
  const { settings } = useMealSettings();
  const actions = useMealsActions(today);
  const { revalidate } = useMealsMutations();
  const notice = useSheetNotice();
  const closedError = useRef<string | null>(null);
  useRevalidateOnFocus(revalidate);

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/(tabs)/more'));

  const openSheet = useCallback((request: MealsSheetRequest) => {
    setSheet({ ...request, key: Date.now() } as MealsSheet);
    setSheetOpen(true);
  }, []);

  const handleClosed = useCallback(() => {
    notice.flush();
    setSheet(null);
    const message = closedError.current;
    closedError.current = null;
    if (message) notifyError(message);
  }, [notice]);

  const registered = useCallback((turn: MealTurn) => {
    setPinned(turn);
    setReplacing(null);
  }, []);

  const pickDish = useCallback(
    async (turn: MealTurn, target: Meal | null, choice: DishChoice): Promise<MealsSubmitResult> => {
      const content =
        choice.kind === 'DISH'
          ? { kind: 'DISH' as const, dishId: choice.dishId }
          : { kind: 'LEFTOVER' as const, leftoverId: choice.leftoverId };
      const result = await actions.saveMeal(turn, content, target);
      if (result.status !== 'done') return result;
      registered(turn);
      notice.queue(mealSavedMessage(turn.slot, choice.kind === 'LEFTOVER' ? `Sobras de ${choice.name}` : choice.name));
      return result;
    },
    [actions, notice, registered]
  );

  const saveOther = useCallback(
    async (turn: MealTurn, target: Meal | null, values: OtherMealValues): Promise<MealsSubmitResult> => {
      const result = await actions.saveMeal(turn, { kind: 'OTHER', ...values }, target);
      if (result.status !== 'done') return result;
      registered(turn);
      notice.queue(mealSavedMessage(turn.slot, values.isCheat ? `${values.name} · cheat meal` : values.name));
      return result;
    },
    [actions, notice, registered]
  );

  const saveDish = useCallback(
    async (dish: MealDish | undefined, payload: CreateMealDishPayload): Promise<MealsSubmitResult> => {
      try {
        if (dish) await actions.updateDish(dish.id, payload);
        else await actions.createDish(payload);
        notice.queue(dish ? 'Plato actualizado' : `Plato agregado: ${payload.name}`);
        return { status: 'done' };
      } catch (err) {
        if (dish && isNotFound(err)) {
          closedError.current = 'Ese plato ya no existe. Lo borraron desde otro dispositivo. Actualizamos el catálogo.';
          return { status: 'closed' };
        }
        return toSubmitError(err, 'No pudimos guardar el plato. Revisá tu conexión y probá de nuevo.');
      }
    },
    [actions, notice]
  );

  const saveTypicals = useCallback(
    async (names: string[]): Promise<MealsSubmitResult> => {
      try {
        const created = await actions.createDishesBulk(names);
        const count = created.length === 1 ? '1 plato' : `${created.length} platos`;
        notice.queue(`Agregaste ${count}. Ya te podemos sugerir qué comer.`);
        return { status: 'done' };
      } catch (err) {
        return toSubmitError(err, 'No pudimos agregar los platos. Revisá tu conexión y probá de nuevo.');
      }
    },
    [actions, notice]
  );

  const saveSettings = useCallback(
    async (repeatWindowDays: number): Promise<MealsSubmitResult> => {
      try {
        await actions.updateSettings(repeatWindowDays);
        notice.queue('Ajustes guardados');
        return { status: 'done' };
      } catch (err) {
        return toSubmitError(err, 'No pudimos guardar los ajustes. Revisá tu conexión y probá de nuevo.');
      }
    },
    [actions, notice]
  );

  const saveMealForm = useCallback(
    async (meal: Meal | undefined, values: MealFormValues): Promise<MealsSubmitResult> => {
      let saved = meal;
      if (values.content) {
        const result = await actions.saveMeal(
          values.turn,
          values.content,
          meal ?? null,
          mealTakenHelp(values.turn.slot)
        );
        if (result.status !== 'done') return result;
        saved = result.meal;
      }
      if (saved && values.leftovers !== Boolean(saved.leftover)) {
        try {
          if (values.leftovers) await actions.markLeftovers(saved.id);
          else await actions.unmarkLeftovers(saved.id);
        } catch (err) {
          if (!isConflict(err)) {
            return toSubmitError(err, 'No pudimos guardar las sobras. Revisá tu conexión y probá de nuevo.');
          }
        }
      }
      const name = values.content?.kind === 'SKIPPED' ? null : saved ? mealDisplayName(saved) : null;
      notice.queue(name ? mealSavedMessage(values.turn.slot, name) : mealSkippedMessage(values.turn.slot));
      return { status: 'done' };
    },
    [actions, notice]
  );

  const subtitle =
    tab === 'catalog'
      ? catalogSubtitle(dishes)
      : tab === 'history'
        ? 'Lo que comieron, del más nuevo al más viejo'
        : dishes?.length === 0
          ? 'Arranquemos por el catálogo'
          : capitalize(formatMealDate(today));

  return (
    <Screen insetBottom>
      <YStack gap={SPACING.md}>
        <ScreenHeader
          title="¿Qué comemos?"
          accent="comemos?"
          subtitle={subtitle}
          onBack={goBack}
          backLabel="Volver a Más"
          action={
            tab === 'catalog' ? (
              <IconButton
                icon={GearIcon}
                variant="glass"
                accessibilityLabel="Ajustes de Comidas"
                onPress={() => openSheet({ kind: 'settings' })}
              />
            ) : undefined
          }
        />
        <SegmentedControl data={TABS} value={tab} onChange={setTab} accessibilityLabel="Secciones de Comidas" />
      </YStack>

      {tab === 'today' ? (
        <TodayView
          today={today}
          hour={hour}
          dishes={dishes}
          leftovers={leftovers}
          settings={settings}
          pinned={pinned}
          onPin={setPinned}
          replacing={replacing}
          onReplacingChange={setReplacing}
          actions={actions}
          openSheet={openSheet}
          onShowCatalog={() => setTab('catalog')}
          onShowHistory={() => setTab('history')}
        />
      ) : null}
      {tab === 'catalog' ? <CatalogView today={today} actions={actions} openSheet={openSheet} /> : null}
      {tab === 'history' ? <HistoryView today={today} actions={actions} openSheet={openSheet} /> : null}

      {sheet?.kind === 'choose' ? (
        <ChooseDishSheet
          key={sheet.key}
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          turn={sheet.turn}
          today={today}
          dishes={dishes ?? []}
          leftovers={leftovers ?? []}
          onPick={choice => pickDish(sheet.turn, sheet.replacing, choice)}
          onClosed={handleClosed}
        />
      ) : null}
      {sheet?.kind === 'other' ? (
        <OtherMealSheet
          key={sheet.key}
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          turn={sheet.turn}
          today={today}
          onSubmit={values => saveOther(sheet.turn, sheet.replacing, values)}
          onClosed={handleClosed}
        />
      ) : null}
      {sheet?.kind === 'dish' ? (
        <DishFormSheet
          key={sheet.key}
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          dish={sheet.dish}
          initialName={sheet.initialName}
          dishes={dishes ?? []}
          today={today}
          onSubmit={payload => saveDish(sheet.dish, payload)}
          onClosed={handleClosed}
        />
      ) : null}
      {sheet?.kind === 'settings' ? (
        <SettingsSheet
          key={sheet.key}
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          settings={settings}
          onSubmit={saveSettings}
          onClosed={handleClosed}
        />
      ) : null}
      {sheet?.kind === 'typicals' ? (
        <TypicalDishesSheet
          key={sheet.key}
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          onSubmit={saveTypicals}
          onClosed={handleClosed}
        />
      ) : null}
      {sheet?.kind === 'meal' ? (
        <MealFormSheet
          key={sheet.key}
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          meal={sheet.meal}
          initialTurn={sheet.turn}
          dishes={dishes ?? []}
          today={today}
          onSubmit={values => saveMealForm(sheet.meal, values)}
          onClosed={handleClosed}
        />
      ) : null}
    </Screen>
  );
}
