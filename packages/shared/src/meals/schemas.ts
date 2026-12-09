import { z } from 'zod';

import { isoDateStringSchema } from '../common/dates';
import { PAGE_MAX, SEARCH_QUERY_MAX_LENGTH, idSchema } from '../common/limits';
import {
  MEAL_DISHES_BULK_MAX,
  MEAL_DISH_EFFORTS,
  MEAL_DISH_SLOTS,
  MEAL_DISH_STATUSES,
  MEAL_EXCLUDE_MAX,
  MEAL_NAME_MAX,
  MEAL_REPEAT_WINDOW_MAX_DAYS,
  MEAL_REPEAT_WINDOW_MIN_DAYS,
  MEAL_SLOTS,
} from './constants';

/** Ids separados por coma del query string (`exclude=a,b`), sin vacíos ni repetidos. */
function parseIdList(value: string | undefined): string[] {
  const ids = (value ?? '').split(',').map(id => id.trim());
  return [...new Set(ids.filter(Boolean))];
}

const mealNameSchema = z.string().trim().min(1).max(MEAL_NAME_MAX);

export const listMealDishesSchema = z.object({
  status: z.enum(MEAL_DISH_STATUSES).optional(),
  q: z.string().trim().max(SEARCH_QUERY_MAX_LENGTH).optional(),
});

export type ListMealDishesParams = z.infer<typeof listMealDishesSchema>;

export const createMealDishSchema = z.object({
  name: mealNameSchema,
  slot: z.enum(MEAL_DISH_SLOTS),
  effort: z.enum(MEAL_DISH_EFFORTS).nullable().optional(),
});

export type CreateMealDishPayload = z.infer<typeof createMealDishSchema>;

export const createMealDishesBulkSchema = z.object({
  names: z.array(mealNameSchema).min(1).max(MEAL_DISHES_BULK_MAX),
});

export type CreateMealDishesBulkPayload = z.infer<typeof createMealDishesBulkSchema>;

export const updateMealDishSchema = z
  .object({
    name: mealNameSchema.optional(),
    slot: z.enum(MEAL_DISH_SLOTS).optional(),
    effort: z.enum(MEAL_DISH_EFFORTS).nullable().optional(),
  })
  .strict();

export type UpdateMealDishPayload = z.infer<typeof updateMealDishSchema>;

export const mealSuggestionSchema = z.object({
  date: isoDateStringSchema,
  slot: z.enum(MEAL_SLOTS),
  exclude: z.string().optional().transform(parseIdList).pipe(z.array(idSchema).max(MEAL_EXCLUDE_MAX)),
});

export type MealSuggestionParams = z.infer<typeof mealSuggestionSchema>;

export const listMealsSchema = z.object({
  page: z.coerce.number().int().min(1).max(PAGE_MAX).default(1),
});

export type ListMealsParams = z.infer<typeof listMealsSchema>;

const MEAL_CONTENT_SHAPES = [
  { kind: z.literal('DISH'), dishId: idSchema },
  { kind: z.literal('LEFTOVER'), leftoverId: idSchema },
  { kind: z.literal('OTHER'), name: mealNameSchema, isCheat: z.boolean().default(false) },
  { kind: z.literal('SKIPPED') },
] as const;

const mealPlacementShape = { date: isoDateStringSchema, slot: z.enum(MEAL_SLOTS) };

/** Qué se comió en un turno, sin la fecha ni el turno: es el body de reemplazar una comida. */
export const mealContentSchema = z.discriminatedUnion('kind', [
  z.object(MEAL_CONTENT_SHAPES[0]).strict(),
  z.object(MEAL_CONTENT_SHAPES[1]).strict(),
  z.object(MEAL_CONTENT_SHAPES[2]).strict(),
  z.object(MEAL_CONTENT_SHAPES[3]).strict(),
]);

export type MealContentPayload = z.infer<typeof mealContentSchema>;

export const createMealSchema = z.discriminatedUnion('kind', [
  z.object({ ...mealPlacementShape, ...MEAL_CONTENT_SHAPES[0] }).strict(),
  z.object({ ...mealPlacementShape, ...MEAL_CONTENT_SHAPES[1] }).strict(),
  z.object({ ...mealPlacementShape, ...MEAL_CONTENT_SHAPES[2] }).strict(),
  z.object({ ...mealPlacementShape, ...MEAL_CONTENT_SHAPES[3] }).strict(),
]);

export type CreateMealPayload = z.infer<typeof createMealSchema>;

export const mealOtherNamesSchema = z.object({
  q: z.string().trim().max(MEAL_NAME_MAX).optional(),
});

export type MealOtherNamesParams = z.infer<typeof mealOtherNamesSchema>;

export const updateMealSettingsSchema = z
  .object({
    repeatWindowDays: z.number().int().min(MEAL_REPEAT_WINDOW_MIN_DAYS).max(MEAL_REPEAT_WINDOW_MAX_DAYS),
  })
  .strict();

export type UpdateMealSettingsPayload = z.infer<typeof updateMealSettingsSchema>;
