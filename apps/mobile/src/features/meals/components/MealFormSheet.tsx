import {
  addDaysToIsoDate,
  formatMealTurn,
  MEAL_FUTURE_DAYS,
  MEAL_NAME_MAX,
  MEAL_PAST_DAYS,
  MEAL_SLOT_LABELS,
} from '@omni/shared/meals';
import { FONT_SIZE, SPACING } from '@omni/shared/theme';
import { useCallback, useState } from 'react';
import { YStack } from 'tamagui';

import { Button, FormSheet, Paragraph, SegmentedControl, Select, Switch, TextField } from '@/shared/ui';

import { useMealsSheetSubmit } from '../hooks/useMealsSheetSubmit';
import { formatHistoryDay } from '../utils/mealFormat';
import { MealsErrorBanner } from './MealsErrorBanner';

import type { MealsSubmitResult } from '../utils/mealsSubmit';
import type { Meal, MealContentPayload, MealDish, MealSlot, MealTurn } from '@omni/shared/meals';

type Mode = 'DISH' | 'OTHER' | 'SKIPPED';

export type MealFormValues = {
  turn: MealTurn;
  content: MealContentPayload | null;
  leftovers: boolean;
};

const MODE_OPTIONS = [
  { value: 'DISH', label: 'Del catálogo' },
  { value: 'OTHER', label: 'Otra cosa' },
  { value: 'SKIPPED', label: 'Salteada' },
] as const;

const SLOT_OPTIONS = [
  { value: 'LUNCH', label: MEAL_SLOT_LABELS.LUNCH },
  { value: 'DINNER', label: MEAL_SLOT_LABELS.DINNER },
] as const;

const NO_DISH = '';

type MealFormSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  meal?: Meal;
  initialTurn?: MealTurn;
  dishes: readonly MealDish[];
  today: string;
  onSubmit: (values: MealFormValues) => Promise<MealsSubmitResult>;
  onClosed?: () => void;
};

/** Fechas que se pueden cargar: de mañana a `MEAL_PAST_DAYS` días atrás, la más nueva primero. */
function dateOptions(today: string) {
  const offsets = Array.from({ length: MEAL_FUTURE_DAYS + MEAL_PAST_DAYS + 1 }, (_, index) => MEAL_FUTURE_DAYS - index);
  return offsets.map(offset => {
    const date = addDaysToIsoDate(today, offset);
    const label =
      offset === -1 ? `Ayer · ${formatHistoryDay(date, today).toLowerCase()}` : formatHistoryDay(date, today);
    return { value: date, label };
  });
}

/** Modo inicial de la hoja según lo que se comió: con plato (también sobras), otra cosa o salteada. */
function initialMode(meal: Meal | undefined): Mode {
  if (!meal) return 'DISH';
  if (meal.kind === 'OTHER') return 'OTHER';
  if (meal.kind === 'SKIPPED') return 'SKIPPED';
  return 'DISH';
}

/**
 * «Cargar comida pasada» (fecha hasta 30 días atrás o mañana, turno y qué comieron) o, con `meal`, «Cambiar comida»
 * (misma hoja con fecha y turno fijos). Qué comieron: del catálogo (con «Quedaron sobras»), otra cosa (texto y cheat
 * meal) o salteada. En la edición `content` llega `null` si solo cambió el switch de sobras, y «Guardar cambios» queda
 * deshabilitado sin cambios. Un turno ya cargado (409) queda en un banner arriba con el mensaje de la API.
 */
export function MealFormSheet({
  open,
  onOpenChange,
  meal,
  initialTurn,
  dishes,
  today,
  onSubmit,
  onClosed,
}: MealFormSheetProps) {
  const [date, setDate] = useState(meal?.date ?? initialTurn?.date ?? today);
  const [slot, setSlot] = useState<MealSlot>(meal?.slot ?? initialTurn?.slot ?? 'DINNER');
  const [mode, setMode] = useState<Mode>(initialMode(meal));
  const [dishId, setDishId] = useState(meal?.dishId ?? NO_DISH);
  const [name, setName] = useState(meal?.kind === 'OTHER' ? (meal.name ?? '') : '');
  const [isCheat, setIsCheat] = useState(meal?.isCheat ?? false);
  const [leftovers, setLeftovers] = useState(Boolean(meal?.leftover));
  const [fieldError, setFieldError] = useState<string | null>(null);
  const close = useCallback(() => onOpenChange(false), [onOpenChange]);
  const { submitting, error, run } = useMealsSheetSubmit(onSubmit, close);

  const options = dishes
    .filter(dish => !dish.pausedAt || dish.id === meal?.dishId)
    .map(dish => ({ value: dish.id, label: dish.name }));
  if (meal?.dishId && !options.some(option => option.value === meal.dishId)) {
    options.unshift({ value: meal.dishId, label: meal.name ?? 'Plato' });
  }
  const dishData = dishId === NO_DISH ? [{ value: NO_DISH, label: 'Elegí un plato' }, ...options] : options;

  const buildContent = (): MealContentPayload | string => {
    if (mode === 'SKIPPED') return { kind: 'SKIPPED' };
    if (mode === 'OTHER') return name.trim() ? { kind: 'OTHER', name: name.trim(), isCheat } : 'Contá qué comieron';
    return dishId === NO_DISH ? 'Elegí un plato' : { kind: 'DISH', dishId };
  };

  const contentChanged =
    !meal ||
    mode !== initialMode(meal) ||
    (mode === 'DISH' && dishId !== meal.dishId) ||
    (mode === 'OTHER' && (name.trim() !== meal.name || isCheat !== meal.isCheat));
  const leftoversChanged = mode === 'DISH' && leftovers !== Boolean(meal?.leftover);
  const dirty = !meal || contentChanged || leftoversChanged;

  const handleSubmit = async () => {
    if (!dirty || submitting) return;
    const content = buildContent();
    if (typeof content === 'string') {
      setFieldError(content);
      return;
    }
    await run({
      turn: { date, slot },
      content: contentChanged ? content : null,
      leftovers: mode === 'DISH' && leftovers,
    });
  };

  return (
    <FormSheet
      open={open}
      onOpenChange={onOpenChange}
      title={meal ? 'Cambiar comida' : 'Cargar comida pasada'}
      busy={submitting}
      onClosed={onClosed}
    >
      {error ? <MealsErrorBanner message={error.message} help={error.help} /> : null}
      {meal ? (
        <YStack gap={SPACING['3xs']}>
          <Paragraph fontSize={FONT_SIZE.md} fontWeight="600">
            Turno
          </Paragraph>
          <Paragraph fontSize={FONT_SIZE.md} color="dimmed">
            {formatMealTurn(meal, today)}
          </Paragraph>
        </YStack>
      ) : (
        <>
          <YStack gap={SPACING.xs}>
            <Paragraph fontSize={FONT_SIZE.md} fontWeight="600">
              Fecha *
            </Paragraph>
            <Select data={dateOptions(today)} value={date} onChange={setDate} accessibilityLabel="Fecha" />
            <Paragraph fontSize={FONT_SIZE.sm} color="dimmed">
              {`Hasta ${MEAL_PAST_DAYS} días atrás.`}
            </Paragraph>
          </YStack>
          <YStack gap={SPACING.xs}>
            <Paragraph fontSize={FONT_SIZE.md} fontWeight="600">
              Turno
            </Paragraph>
            <SegmentedControl data={SLOT_OPTIONS} value={slot} onChange={setSlot} accessibilityLabel="Turno" />
          </YStack>
        </>
      )}
      <YStack gap={SPACING.xs}>
        <Paragraph fontSize={FONT_SIZE.md} fontWeight="600">
          ¿Qué comieron?
        </Paragraph>
        <SegmentedControl
          data={MODE_OPTIONS}
          value={mode}
          onChange={next => {
            setMode(next);
            setFieldError(null);
          }}
          accessibilityLabel="¿Qué comieron?"
        />
      </YStack>
      {mode === 'DISH' ? (
        <>
          <YStack gap={SPACING.xs}>
            <Paragraph fontSize={FONT_SIZE.md} fontWeight="600">
              Plato *
            </Paragraph>
            <Select
              data={dishData}
              value={dishId}
              onChange={value => {
                setDishId(value);
                setFieldError(null);
              }}
              accessibilityLabel="Plato"
            />
            {fieldError ? (
              <Paragraph fontSize={FONT_SIZE.sm} color="destructive">
                {fieldError}
              </Paragraph>
            ) : null}
          </YStack>
          <Switch
            checked={leftovers}
            onCheckedChange={setLeftovers}
            label="Quedaron sobras"
            disabled={Boolean(meal?.leftover?.consumed)}
          />
        </>
      ) : null}
      {mode === 'OTHER' ? (
        <>
          <TextField
            label="¿Qué comieron?"
            required
            description={`${name.length}/${MEAL_NAME_MAX}`}
            placeholder="Ej: Hamburguesas"
            maxLength={MEAL_NAME_MAX}
            value={name}
            onChangeText={(text: string) => {
              setName(text);
              setFieldError(null);
            }}
            error={fieldError ?? undefined}
            returnKeyType="done"
          />
          <Switch
            checked={isCheat}
            onCheckedChange={setIsCheat}
            label="Fue cheat meal"
            description="Queda marcada en el historial."
          />
        </>
      ) : null}
      <Button fullWidth size="lg" loading={submitting} disabled={!dirty} onPress={() => void handleSubmit()}>
        {meal ? 'Guardar cambios' : 'Guardar'}
      </Button>
    </FormSheet>
  );
}
