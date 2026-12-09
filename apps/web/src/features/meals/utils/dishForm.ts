import { z } from 'zod';

import type { CreateMealDishPayload, MealDish } from '@omni/shared/meals';

import { MEAL_DISH_EFFORTS, MEAL_DISH_SLOTS, MEAL_NAME_MAX } from '@omni/shared/meals';

export const dishFormSchema = z.object({
  name: z.string().trim().min(1, 'Escribí el nombre del plato').max(MEAL_NAME_MAX, `Hasta ${MEAL_NAME_MAX} caracteres`),
  slot: z.enum(MEAL_DISH_SLOTS),
  effort: z.enum([...MEAL_DISH_EFFORTS, 'NONE']),
});

export type DishFormValues = z.infer<typeof dishFormSchema>;

/** Valores iniciales: los del plato a editar, o un alta con el nombre sugerido (búsqueda sin resultados). */
export function toDishFormValues(dish?: MealDish, name = ''): DishFormValues {
  return dish
    ? { name: dish.name, slot: dish.slot, effort: dish.effort ?? 'NONE' }
    : { name, slot: 'BOTH', effort: 'NONE' };
}

/** Body del POST o PATCH: «Sin definir» viaja como `null`. */
export function toDishPayload(values: DishFormValues): CreateMealDishPayload {
  return { name: values.name.trim(), slot: values.slot, effort: values.effort === 'NONE' ? null : values.effort };
}
