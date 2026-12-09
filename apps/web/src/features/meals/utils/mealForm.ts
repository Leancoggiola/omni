import { z } from 'zod';

import type { Meal, MealContentPayload, MealSlot } from '@omni/shared/meals';

import { MEAL_NAME_MAX, MEAL_SLOTS } from '@omni/shared/meals';

export const MEAL_FORM_CHOICES = ['DISH', 'OTHER', 'SKIPPED'] as const;

export type MealFormChoice = (typeof MEAL_FORM_CHOICES)[number];

export const MEAL_FORM_CHOICE_LABELS: Record<MealFormChoice, string> = {
  DISH: 'Del catálogo',
  OTHER: 'Otra cosa',
  SKIPPED: 'Salteada',
};

export const mealFormSchema = z
  .object({
    date: z.string().min(1, 'Elegí la fecha'),
    slot: z.enum(MEAL_SLOTS),
    choice: z.enum(MEAL_FORM_CHOICES),
    dishId: z.string(),
    name: z.string().trim().max(MEAL_NAME_MAX, `Hasta ${MEAL_NAME_MAX} caracteres`),
    isCheat: z.boolean(),
    leftovers: z.boolean(),
  })
  .superRefine((values, ctx) => {
    if (values.choice === 'DISH' && !values.dishId) {
      ctx.addIssue({ code: 'custom', path: ['dishId'], message: 'Elegí un plato' });
    }
    if (values.choice === 'OTHER' && !values.name) {
      ctx.addIssue({ code: 'custom', path: ['name'], message: 'Escribí qué comieron' });
    }
  });

export type MealFormValues = z.infer<typeof mealFormSchema>;

/** Valores iniciales: los de la comida a cambiar, o una comida nueva en la fecha y el turno dados. */
export function toMealFormValues(date: string, slot: MealSlot, meal?: Meal): MealFormValues {
  const base = { date, slot, dishId: '', name: '', isCheat: false, leftovers: false };
  if (!meal) return { ...base, choice: 'DISH' };
  if (meal.kind === 'SKIPPED') return { ...base, choice: 'SKIPPED' };
  if (meal.kind === 'OTHER') return { ...base, choice: 'OTHER', name: meal.name ?? '', isCheat: meal.isCheat };
  return { ...base, choice: 'DISH', dishId: meal.dishId ?? '', leftovers: meal.leftover !== null };
}

/** Qué se comió, sin la fecha ni el turno: el body de reemplazar y la base del alta. */
export function toMealContent(values: MealFormValues): MealContentPayload {
  if (values.choice === 'SKIPPED') return { kind: 'SKIPPED' };
  if (values.choice === 'OTHER') return { kind: 'OTHER', name: values.name.trim(), isCheat: values.isCheat };
  return { kind: 'DISH', dishId: values.dishId };
}
