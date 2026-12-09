import type { Meal, MealDish, MealTurn } from '@omni/shared/meals';

export type MealsTab = 'today' | 'catalog' | 'history';

/** Hoja abierta en Comidas; `replacing` es el registro que se reemplaza (Cambiar) o `null` para registrar uno nuevo. */
export type MealsSheetRequest =
  | { kind: 'choose'; turn: MealTurn; replacing: Meal | null }
  | { kind: 'other'; turn: MealTurn; replacing: Meal | null }
  | { kind: 'dish'; dish?: MealDish; initialName?: string }
  | { kind: 'settings' }
  | { kind: 'typicals' }
  | { kind: 'meal'; meal?: Meal; turn?: MealTurn };

export type MealsSheet = MealsSheetRequest & { key: number };

export type OpenMealsSheet = (request: MealsSheetRequest) => void;
