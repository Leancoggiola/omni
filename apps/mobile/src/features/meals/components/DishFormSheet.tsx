import { formatDaysSince, MEAL_DISH_SLOT_LABELS, MEAL_NAME_MAX } from '@omni/shared/meals';
import { FONT_SIZE, SPACING } from '@omni/shared/theme';
import { useCallback, useState } from 'react';
import { YStack } from 'tamagui';

import { Button, FormSheet, Paragraph, SegmentedControl, TextField } from '@/shared/ui';

import { useMealsSheetSubmit } from '../hooks/useMealsSheetSubmit';
import { daysSinceEaten, isDuplicateDishName } from '../utils/mealFormat';
import { MealsErrorBanner } from './MealsErrorBanner';

import type { MealsSubmitResult } from '../utils/mealsSubmit';
import type { CreateMealDishPayload, MealDish, MealDishEffort, MealDishSlot } from '@omni/shared/meals';

type EffortValue = MealDishEffort | 'NONE';

const DUPLICATE_MESSAGE = 'Ya tienen un plato con ese nombre.';

const SLOT_OPTIONS = [
  { value: 'LUNCH', label: MEAL_DISH_SLOT_LABELS.LUNCH },
  { value: 'DINNER', label: MEAL_DISH_SLOT_LABELS.DINNER },
  { value: 'BOTH', label: 'Los dos' },
] as const;

const EFFORT_OPTIONS = [
  { value: 'NONE', label: 'Sin definir' },
  { value: 'QUICK', label: 'Rápida' },
  { value: 'ELABORATE', label: 'Elaborada' },
] as const;

type DishFormSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dish?: MealDish;
  initialName?: string;
  dishes: readonly MealDish[];
  today: string;
  onSubmit: (payload: CreateMealDishPayload) => Promise<MealsSubmitResult>;
  onClosed?: () => void;
};

/**
 * Alta («Nuevo plato») o edición («Editar plato») de un plato: nombre (1 a 60, único por hogar sin mayúsculas ni
 * tildes: el repetido se avisa debajo del campo antes del request, y también si lo devuelve la API), turno y
 * esfuerzo opcional. En la edición «Guardar cambios» queda deshabilitado sin cambios. El padre la remonta con `key`.
 */
export function DishFormSheet({
  open,
  onOpenChange,
  dish,
  initialName,
  dishes,
  today,
  onSubmit,
  onClosed,
}: DishFormSheetProps) {
  const [name, setName] = useState(dish?.name ?? initialName ?? '');
  const [slot, setSlot] = useState<MealDishSlot>(dish?.slot ?? 'BOTH');
  const [effort, setEffort] = useState<EffortValue>(dish?.effort ?? 'NONE');
  const [nameError, setNameError] = useState<string | null>(null);
  const close = useCallback(() => onOpenChange(false), [onOpenChange]);
  const { submitting, error, run } = useMealsSheetSubmit(onSubmit, close);

  const payload: CreateMealDishPayload = { name: name.trim(), slot, effort: effort === 'NONE' ? null : effort };
  const dirty = !dish || payload.name !== dish.name || payload.slot !== dish.slot || payload.effort !== dish.effort;
  const apiNameError = error?.message === DUPLICATE_MESSAGE ? error.message : null;

  const handleSubmit = async () => {
    if (!dirty || submitting) return;
    if (payload.name === '') {
      setNameError('Ponele un nombre al plato');
      return;
    }
    if (isDuplicateDishName(dishes, payload.name, dish?.id)) {
      setNameError(DUPLICATE_MESSAGE);
      return;
    }
    await run(payload);
  };

  return (
    <FormSheet
      open={open}
      onOpenChange={onOpenChange}
      title={dish ? 'Editar plato' : 'Nuevo plato'}
      busy={submitting}
      onClosed={onClosed}
    >
      {dish ? (
        <Paragraph color="dimmed" fontSize={FONT_SIZE.sm}>
          {`Última vez: ${formatDaysSince(daysSinceEaten(dish, today)).toLowerCase()}`}
        </Paragraph>
      ) : null}
      {error && !apiNameError ? <MealsErrorBanner message={error.message} help={error.help} /> : null}
      <TextField
        label="Nombre"
        required
        description={`${name.length}/${MEAL_NAME_MAX}`}
        placeholder="Ej: Milanesas con puré"
        maxLength={MEAL_NAME_MAX}
        value={name}
        onChangeText={(text: string) => {
          setName(text);
          setNameError(null);
        }}
        error={nameError ?? apiNameError ?? undefined}
        returnKeyType="done"
      />
      <YStack gap={SPACING.xs}>
        <Paragraph fontSize={FONT_SIZE.md} fontWeight="600">
          ¿Cuándo se come?
        </Paragraph>
        <SegmentedControl data={SLOT_OPTIONS} value={slot} onChange={setSlot} accessibilityLabel="¿Cuándo se come?" />
      </YStack>
      <YStack gap={SPACING.xs}>
        <Paragraph fontSize={FONT_SIZE.md} fontWeight="600">
          Esfuerzo
        </Paragraph>
        <SegmentedControl data={EFFORT_OPTIONS} value={effort} onChange={setEffort} accessibilityLabel="Esfuerzo" />
        <Paragraph fontSize={FONT_SIZE.sm} color="dimmed">
          {dish
            ? 'Cambiar el nombre no toca el historial: las comidas pasadas guardan el nombre que tenían.'
            : 'El esfuerzo es opcional. Sirve para elegir algo rápido en la semana.'}
        </Paragraph>
      </YStack>
      <Button fullWidth size="lg" loading={submitting} disabled={!dirty} onPress={() => void handleSubmit()}>
        {dish ? 'Guardar cambios' : 'Guardar plato'}
      </Button>
    </FormSheet>
  );
}
