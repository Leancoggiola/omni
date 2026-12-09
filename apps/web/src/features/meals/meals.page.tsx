import { FC } from 'react';

import { CatalogView } from './components/Catalog/CatalogView';
import { HistoryView } from './components/History/HistoryView';
import { TodayView } from './components/Today/TodayView';

/** Comidas · Hoy (`/meals`): qué comer en el próximo turno. */
export const MealsTodayPage: FC = () => <TodayView />;

/** Comidas · Catálogo (`/meals/catalog`). */
export const MealsCatalogPage: FC = () => <CatalogView />;

/** Comidas · Historial (`/meals/history`). */
export const MealsHistoryPage: FC = () => <HistoryView />;
