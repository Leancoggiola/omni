import { RouteObject } from 'react-router-dom';

export const mealsRoute: RouteObject = {
  path: '/meals',
  children: [
    { index: true, lazy: async () => ({ Component: (await import('./meals.page')).MealsTodayPage }) },
    { path: 'catalog', lazy: async () => ({ Component: (await import('./meals.page')).MealsCatalogPage }) },
    { path: 'history', lazy: async () => ({ Component: (await import('./meals.page')).MealsHistoryPage }) },
  ],
};
