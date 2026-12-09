import { adminRoute } from '@/features/admin';
import { loginRoute } from '@/features/auth';
import { gymRoute } from '@/features/gym';
import { homeRoute } from '@/features/home';
import { mealsRoute } from '@/features/meals';
import { mediaRoute } from '@/features/media';
import { pantryRoute } from '@/features/pantry';
import { profileRoute } from '@/features/profile';
import { splitExpensesRoute } from '@/features/split-expenses';

export const protectedRoutes = [
  homeRoute,
  mediaRoute,
  pantryRoute,
  mealsRoute,
  splitExpensesRoute,
  profileRoute,
  adminRoute,
  gymRoute,
];
export const guestRoutes = [loginRoute];
