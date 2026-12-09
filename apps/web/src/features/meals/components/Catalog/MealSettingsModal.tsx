import { FC, FormEvent, useState } from 'react';
import { Alert, Button, Divider, Group, Modal, NumberInput, Stack, Text } from '@mantine/core';

import { getErrorMessage, notifySuccess } from '@/shared/ui';

import type { MealSettings, UpdateMealSettingsPayload } from '@omni/shared/meals';

import { MEAL_REPEAT_WINDOW_MAX_DAYS, MEAL_REPEAT_WINDOW_MIN_DAYS } from '@omni/shared/meals';

interface MealSettingsModalProps {
  opened: boolean;
  onClose: () => void;
  settings: MealSettings;
  onSave: (payload: UpdateMealSettingsPayload) => Promise<unknown>;
}

type SettingsFormProps = Omit<MealSettingsModalProps, 'opened'>;

/** Días sin repetir (1 a 14) y el vencimiento de las sobras, fijo y solo informado. */
const SettingsForm: FC<SettingsFormProps> = ({ settings, onSave, onClose }) => {
  const [days, setDays] = useState<number>(settings.repeatWindowDays);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const valid = Number.isInteger(days) && days >= MEAL_REPEAT_WINDOW_MIN_DAYS && days <= MEAL_REPEAT_WINDOW_MAX_DAYS;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving || !valid) return;
    setSaving(true);
    setSubmitError(null);
    try {
      await onSave({ repeatWindowDays: days });
      notifySuccess('Ajustes guardados');
      onClose();
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'No se pudieron guardar los ajustes'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form noValidate onSubmit={event => void handleSubmit(event)}>
      <Stack gap="md">
        {submitError && <Alert color="destructive">{submitError}</Alert>}
        <Text size="sm" c="dimmed">
          Vale para todo el hogar.
        </Text>
        <NumberInput
          label="No repetir un plato durante"
          description="Entre 1 y 14 días. Si no alcanza, se sugiere el que hace más que no comen."
          min={MEAL_REPEAT_WINDOW_MIN_DAYS}
          max={MEAL_REPEAT_WINDOW_MAX_DAYS}
          clampBehavior="strict"
          allowDecimal={false}
          allowNegative={false}
          suffix=" días"
          value={days}
          onChange={value => setDays(typeof value === 'number' ? value : Number(value))}
          error={valid ? undefined : 'Elegí entre 1 y 14 días'}
        />
        <Divider />
        <Stack gap="3xs">
          <Text size="sm" fw={600}>
            Las sobras vencen a los {settings.leftoverDays} días
          </Text>
          <Text size="xs" c="dimmed">
            Fijo, para no guardarlas de más.
          </Text>
        </Stack>
        <Group justify="flex-end" gap="sm">
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button type="submit" loading={saving} disabled={!valid || days === settings.repeatWindowDays}>
            Guardar
          </Button>
        </Group>
      </Stack>
    </form>
  );
};

/** Ajustes de las sugerencias del hogar. */
export const MealSettingsModal: FC<MealSettingsModalProps> = ({ opened, onClose, ...props }) => (
  <Modal opened={opened} onClose={onClose} title="Sugerencias" centered>
    <SettingsForm onClose={onClose} {...props} />
  </Modal>
);
