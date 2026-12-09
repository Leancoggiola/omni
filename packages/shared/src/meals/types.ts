import type { MealDishEffort, MealDishSlot, MealKind, MealSlot, MealSuggestionEmptyReason } from './constants';

export interface MealDish {
  id: string;
  createdById: string | null;
  updatedById: string | null;
  name: string;
  slot: MealDishSlot;
  effort: MealDishEffort | null;
  pausedAt: string | null;
  lastEatenOn: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MealLeftoverMark {
  id: string;
  expiresOn: string;
  consumed: boolean;
}

export interface Meal {
  id: string;
  createdById: string | null;
  updatedById: string | null;
  date: string;
  slot: MealSlot;
  kind: MealKind;
  dishId: string | null;
  name: string | null;
  isCheat: boolean;
  leftover: MealLeftoverMark | null;
  createdAt: string;
  updatedAt: string;
}

export interface MealDay {
  date: string;
  meals: Meal[];
}

export interface MealLeftover {
  id: string;
  dishId: string;
  name: string;
  sourceMealId: string;
  cookedOn: string;
  expiresOn: string;
}

export interface MealSuggestionPick {
  dish: MealDish;
  daysSinceLastEaten: number | null;
  fallback: boolean;
}

export type MealSuggestion =
  | { suggestion: MealSuggestionPick; reason: null }
  | { suggestion: null; reason: MealSuggestionEmptyReason };

export interface MealSettings {
  repeatWindowDays: number;
  leftoverDays: number;
}

export interface MealTarget {
  date: string;
  slot: MealSlot;
}
