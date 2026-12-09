import { FC, useState } from 'react';
import { Autocomplete, Button, Group, Modal, Stack, Switch, Text } from '@mantine/core';
import { schemaResolver, useForm } from '@mantine/form';
import { z } from 'zod';

import { useMealOtherNames } from '../hooks/useMealOtherNames';

import { MEAL_NAME_MAX } from '@omni/shared/meals';

const otherMealSchema = z.object({
  name: z.string().trim().min(1, 'Escribí qué comieron').max(MEAL_NAME_MAX, `Hasta ${MEAL_NAME_MAX} caracteres`),
  isCheat: z.boolean(),
});

type OtherMealValues = z.infer<typeof otherMealSchema>;

interface OtherMealModalProps {
  opened: boolean;
  onClose: () => void;
  subtitle: string;
  onSubmit: (values: OtherMealValues) => Promise<void>;
}

type OtherMealFormProps = Omit<OtherMealModalProps, 'opened' | 'subtitle'>;

/** Texto libre con autocompletado de lo que cargaron antes como «otra cosa» y el switch de cheat meal. */
const OtherMealForm: FC<OtherMealFormProps> = ({ onClose, onSubmit }) => {
  const [saving, setSaving] = useState(false);
  const form = useForm<OtherMealValues>({
    mode: 'controlled',
    initialValues: { name: '', isCheat: false },
    validate: schemaResolver(otherMealSchema, { sync: true }),
  });
  const { names } = useMealOtherNames(form.values.name);

  const handleSubmit = async (values: OtherMealValues) => {
    if (saving) return;
    setSaving(true);
    try {
      await onSubmit({ name: values.name.trim(), isCheat: values.isCheat });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form noValidate onSubmit={form.onSubmit(handleSubmit)}>
      <Stack gap="md">
        <Autocomplete
          label="¿Qué comieron?"
          placeholder="Ej: Hamburguesas"
          withAsterisk
          maxLength={MEAL_NAME_MAX}
          data={names}
          data-autofocus
          description={`${form.values.name.length}/${MEAL_NAME_MAX}`}
          inputWrapperOrder={['label', 'input', 'description', 'error']}
          {...form.getInputProps('name')}
        />
        <Switch
          label="Fue cheat meal"
          description="Queda marcada en el historial."
          {...form.getInputProps('isCheat', { type: 'checkbox' })}
        />
        <Group justify="flex-end" gap="sm">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving} disabled={!form.values.name.trim()}>
            Registrar
          </Button>
        </Group>
      </Stack>
    </form>
  );
};

/** «Comimos otra cosa»: nunca entra al catálogo ni se sugiere, y no deja sobras. */
export const OtherMealModal: FC<OtherMealModalProps> = ({ opened, onClose, subtitle, onSubmit }) => (
  <Modal opened={opened} onClose={onClose} title="Comimos otra cosa" centered>
    <Stack gap="md">
      <Text size="sm" c="dimmed">
        {subtitle} · no entra al catálogo
      </Text>
      <OtherMealForm onClose={onClose} onSubmit={onSubmit} />
    </Stack>
  </Modal>
);
