import { FC, useState } from 'react';
import { Alert, Button, Group, Input, Modal, SegmentedControl, Stack, Text, TextInput } from '@mantine/core';
import { schemaResolver, useForm } from '@mantine/form';

import { ApiError } from '@/shared/api';
import { getErrorMessage } from '@/shared/ui';

import { dishFormSchema, toDishFormValues, toDishPayload } from '../utils/dishForm';

import type { DishFormValues } from '../utils/dishForm';
import type { CreateMealDishPayload, MealDish } from '@omni/shared/meals';

import { MEAL_NAME_MAX, normalizeDishName } from '@omni/shared/meals';

const DUPLICATE_MESSAGE = 'Ya tienen un plato con ese nombre.';

const SLOT_OPTIONS = [
  { value: 'LUNCH', label: 'Almuerzo' },
  { value: 'DINNER', label: 'Cena' },
  { value: 'BOTH', label: 'Los dos' },
];

const EFFORT_OPTIONS = [
  { value: 'NONE', label: 'Sin definir' },
  { value: 'QUICK', label: 'Rápida' },
  { value: 'ELABORATE', label: 'Elaborada' },
];

interface DishFormModalProps {
  opened: boolean;
  onClose: () => void;
  /** Con plato es la edición; sin plato, el alta. */
  dish?: MealDish;
  initialName?: string;
  dishes: readonly MealDish[];
  onSubmit: (payload: CreateMealDishPayload) => Promise<void>;
}

type DishFormProps = Omit<DishFormModalProps, 'opened'>;

/**
 * Nombre, turno y esfuerzo opcional. Avisa el nombre repetido antes del POST (mismo criterio que la API) y también
 * si la API responde 409. «Guardar» se habilita recién con cambios.
 */
const DishForm: FC<DishFormProps> = ({ dish, initialName, dishes, onSubmit, onClose }) => {
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const form = useForm<DishFormValues>({
    mode: 'controlled',
    initialValues: toDishFormValues(dish, initialName),
    validate: schemaResolver(dishFormSchema, { sync: true }),
  });

  const handleSubmit = async (values: DishFormValues) => {
    if (saving) return;
    setSubmitError(null);
    const normalized = normalizeDishName(values.name);
    if (dishes.some(other => other.id !== dish?.id && normalizeDishName(other.name) === normalized)) {
      form.setFieldError('name', DUPLICATE_MESSAGE);
      return;
    }
    setSaving(true);
    try {
      await onSubmit(toDishPayload(values));
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) form.setFieldError('name', err.message);
      else setSubmitError(getErrorMessage(err, 'No se pudo guardar el plato'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form noValidate onSubmit={form.onSubmit(handleSubmit)}>
      <Stack gap="md">
        {submitError && <Alert color="destructive">{submitError}</Alert>}
        <TextInput
          label="Nombre"
          placeholder="Ej: Milanesas con puré"
          withAsterisk
          maxLength={MEAL_NAME_MAX}
          data-autofocus
          description={`${form.values.name.length}/${MEAL_NAME_MAX}`}
          inputWrapperOrder={['label', 'input', 'description', 'error']}
          {...form.getInputProps('name')}
        />
        <Input.Wrapper label="¿Cuándo se come?">
          <SegmentedControl
            fullWidth
            aria-label="¿Cuándo se come?"
            data={SLOT_OPTIONS}
            value={form.values.slot}
            onChange={value => form.setFieldValue('slot', value as DishFormValues['slot'])}
          />
        </Input.Wrapper>
        <Input.Wrapper label="Esfuerzo">
          <SegmentedControl
            fullWidth
            aria-label="Esfuerzo"
            data={EFFORT_OPTIONS}
            value={form.values.effort}
            onChange={value => form.setFieldValue('effort', value as DishFormValues['effort'])}
          />
        </Input.Wrapper>
        <Text size="xs" c="dimmed">
          El esfuerzo es opcional. Sirve para elegir algo rápido en la semana.
        </Text>
        <Group justify="flex-end" gap="sm">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving} disabled={dish ? !form.isDirty() : !form.values.name.trim()}>
            {dish ? 'Guardar cambios' : 'Guardar plato'}
          </Button>
        </Group>
      </Stack>
    </form>
  );
};

/** Modal de alta y edición de un plato; el form se desmonta al cerrar y vuelve a su estado inicial. */
export const DishFormModal: FC<DishFormModalProps> = ({ opened, onClose, dish, ...props }) => (
  <Modal opened={opened} onClose={onClose} title={dish ? 'Editar plato' : 'Nuevo plato'} centered>
    <DishForm dish={dish} onClose={onClose} {...props} />
  </Modal>
);
