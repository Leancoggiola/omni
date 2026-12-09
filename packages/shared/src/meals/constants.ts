export const MEAL_SLOTS = ['LUNCH', 'DINNER'] as const satisfies readonly string[];

export type MealSlot = (typeof MEAL_SLOTS)[number];

export const MEAL_DISH_SLOTS = ['LUNCH', 'DINNER', 'BOTH'] as const satisfies readonly string[];

export type MealDishSlot = (typeof MEAL_DISH_SLOTS)[number];

export const MEAL_DISH_EFFORTS = ['QUICK', 'ELABORATE'] as const satisfies readonly string[];

export type MealDishEffort = (typeof MEAL_DISH_EFFORTS)[number];

export const MEAL_KINDS = ['DISH', 'LEFTOVER', 'OTHER', 'SKIPPED'] as const satisfies readonly string[];

export type MealKind = (typeof MEAL_KINDS)[number];

export const MEAL_DISH_STATUSES = ['ACTIVE', 'PAUSED'] as const satisfies readonly string[];

export type MealDishStatus = (typeof MEAL_DISH_STATUSES)[number];

export const MEAL_SUGGESTION_EMPTY_REASONS = ['NO_DISHES', 'EXHAUSTED'] as const satisfies readonly string[];

export type MealSuggestionEmptyReason = (typeof MEAL_SUGGESTION_EMPTY_REASONS)[number];

export const MEAL_NAME_MAX = 60;

export const MEAL_REPEAT_WINDOW_MIN_DAYS = 1;

export const MEAL_REPEAT_WINDOW_MAX_DAYS = 14;

export const MEAL_REPEAT_WINDOW_DEFAULT_DAYS = 4;

export const MEAL_LEFTOVER_DAYS = 3;

export const MEAL_PAST_DAYS = 30;

export const MEAL_FUTURE_DAYS = 1;

export const MEAL_HISTORY_PAGE_DAYS = 10;

export const MEAL_DINNER_FROM_HOUR = 16;

export const MEAL_SUGGESTION_MAX_WEIGHT = 30;

export const MEAL_EXCLUDE_MAX = 100;

export const MEAL_DISHES_BULK_MAX = 50;

export const MEAL_OTHER_NAMES_LIMIT = 10;

export const TYPICAL_DISHES = [
  'Milanesas con puré',
  'Fideos con tuco',
  'Tarta de verdura',
  'Guiso de lentejas',
  'Pollo al horno con papas',
  'Empanadas',
  'Pastel de papa',
  'Arroz con pollo',
  'Tortilla de papa',
  'Wok de verduras',
  'Albóndigas con arroz',
  'Ensalada completa',
] as const satisfies readonly string[];
