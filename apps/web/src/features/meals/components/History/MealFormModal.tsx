import { FC, useState } from 'react';
import {
  Alert,
  Button,
  Group,
  Input,
  Modal,
  SegmentedControl,
  Select,
  Stack,
  Switch,
  Text,
  TextInput,
} from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { schemaResolver, useForm } from '@mantine/form';

import { ApiError } from '@/shared/api';
import { DISPLAY_DATE_FORMAT } from '@/shared/dates';
import { getErrorMessage } from '@/shared/ui';

import { MEAL_FORM_CHOICE_LABELS, MEAL_FORM_CHOICES, mealFormSchema, toMealFormValues } from '../../utils/mealForm';
import { capitalize, formatSlotPhrase } from '../../utils/mealFormat';

import type { MealFormValues } from '../../utils/mealForm';
import type { Meal, MealDish, MealSlot } from '@omni/shared/meals';

import { addDaysToIsoDate, MEAL_FUTURE_DAYS, MEAL_NAME_MAX, MEAL_PAST_DAYS } from '@omni/shared/meals';

const SLOT_OPTIONS = [
  { value: 'LUNCH', label: 'Almuerzo' },
  { value: 'DINNER', label: 'Cena' },
];

const CHOICE_OPTIONS = MEAL_FORM_CHOICES.map(value => ({ value, label: MEAL_FORM_CHOICE_LABELS[value] }));

interface MealFormModalProps {
  opened: boolean;
  onClose: () => void;
  today: string;
  date: string;
  slot: MealSlot;
  /** Con comida es «Cambiar comida» (fecha y turno fijos); sin comida, «Cargar comida pasada». */
  meal?: Meal;
  dishes: readonly MealDish[];
  onSubmit: (values: MealFormValues) => Promise<void>;
}

type MealFormProps = Omit<MealFormModalProps, 'opened'>;

/**
 * Fecha (hasta 30 días atrás), turno y qué comieron: del catálogo (con «Quedaron sobras»), otra cosa (con cheat meal) o
 * salteada. Un 409 (turno ya cargado) queda en un banner con el mensaje de la API.
 */
const MealForm: FC<MealFormProps> = ({ today, date, slot, meal, dishes, onSubmit, onClose }) => {
  const [saving, setSaving] = useState(false);
  const [conflict, setConflict] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const form = useForm<MealFormValues>({
    mode: 'controlled',
    initialValues: toMealFormValues(date, slot, meal),
    validate: schemaResolver(mealFormSchema, { sync: true }),
  });

  const dishOptions = dishes.map(dish => ({
    value: dish.id,
    label: dish.pausedAt ? `${dish.name} (pausado)` : dish.name,
  }));
  if (meal?.dishId && !dishes.some(dish => dish.id === meal.dishId)) {
    dishOptions.unshift({ value: meal.dishId, label: meal.name ?? 'Plato' });
  }

  const handleSubmit = async (values: MealFormValues) => {
    if (saving) return;
    setSaving(true);
    setConflict(null);
    setSubmitError(null);
    try {
      await onSubmit(values);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) setConflict(err.message);
      else setSubmitError(getErrorMessage(err, 'No se pudo guardar la comida'));
    } finally {
      setSaving(false);
    }
  };

  const minDate = addDaysToIsoDate(today, -MEAL_PAST_DAYS);
  const maxDate = addDaysToIsoDate(today, MEAL_FUTURE_DAYS);

  return (
    <form noValidate onSubmit={form.onSubmit(handleSubmit)}>
      <Stack gap="md">
        {conflict && (
          <Alert color="destructive" title={conflict}>
            <Text size="sm">Cambiala desde el historial si querés corregirla.</Text>
          </Alert>
        )}
        {submitError && <Alert color="destructive">{submitError}</Alert>}
        {meal ? (
          <Stack gap="3xs">
            <Text size="sm" fw={600}>
              Turno
            </Text>
            <Text size="sm">{capitalize(formatSlotPhrase(date, slot, today).replace(/^(el|la) /, ''))}</Text>
          </Stack>
        ) : (
          <>
            <DatePickerInput
              label="Fecha"
              withAsterisk
              valueFormat={DISPLAY_DATE_FORMAT}
              minDate={minDate}
              maxDate={maxDate}
              description="Hasta 30 días atrás."
              inputWrapperOrder={['label', 'input', 'description', 'error']}
              {...form.getInputProps('date')}
              onChange={value => form.setFieldValue('date', value ?? '')}
            />
            <Input.Wrapper label="Turno">
              <SegmentedControl
                fullWidth
                aria-label="Turno"
                data={SLOT_OPTIONS}
                value={form.values.slot}
                onChange={value => form.setFieldValue('slot', value as MealSlot)}
              />
            </Input.Wrapper>
          </>
        )}
        <Input.Wrapper label="¿Qué comieron?">
          <SegmentedControl
            fullWidth
            aria-label="¿Qué comieron?"
            data={CHOICE_OPTIONS}
            value={form.values.choice}
            onChange={value => form.setFieldValue('choice', value as MealFormValues['choice'])}
          />
        </Input.Wrapper>
        {form.values.choice === 'DISH' && (
          <>
            <Select
              label="Plato"
              withAsterisk
              searchable
              placeholder="Elegí un plato"
              data={dishOptions}
              nothingFoundMessage="No hay platos con ese nombre"
              {...form.getInputProps('dishId')}
              onChange={value => form.setFieldValue('dishId', value ?? '')}
            />
            <Switch
              label="Quedaron sobras"
              disabled={meal?.leftover?.consumed === true}
              {...form.getInputProps('leftovers', { type: 'checkbox' })}
            />
          </>
        )}
        {form.values.choice === 'OTHER' && (
          <>
            <TextInput
              label="¿Qué comieron?"
              withAsterisk
              maxLength={MEAL_NAME_MAX}
              placeholder="Ej: Asado en familia"
              {...form.getInputProps('name')}
            />
            <Switch label="Fue cheat meal" {...form.getInputProps('isCheat', { type: 'checkbox' })} />
          </>
        )}
        <Group justify="flex-end" gap="sm">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving} disabled={!form.isDirty() && Boolean(meal)}>
            {meal ? 'Guardar cambios' : 'Guardar'}
          </Button>
        </Group>
      </Stack>
    </form>
  );
};

/** «Cargar comida pasada» o «Cambiar comida»; el form se desmonta al cerrar. */
export const MealFormModal: FC<MealFormModalProps> = ({ opened, onClose, meal, ...props }) => (
  <Modal opened={opened} onClose={onClose} title={meal ? 'Cambiar comida' : 'Cargar comida pasada'} centered>
    <MealForm meal={meal} onClose={onClose} {...props} />
  </Modal>
);
