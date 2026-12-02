import { Router } from 'express';
import { idParamsSchema } from '@omni/shared/common';
import {
  createMealDishSchema,
  createMealDishesBulkSchema,
  createMealSchema,
  listMealDishesSchema,
  listMealsSchema,
  mealContentSchema,
  mealOtherNamesSchema,
  mealSuggestionSchema,
  updateMealDishSchema,
  updateMealSettingsSchema,
  type ListMealDishesParams,
  type ListMealsParams,
  type MealOtherNamesParams,
  type MealSuggestionParams,
} from '@omni/shared/meals';
import { authenticateJwt } from '../auth/middleware/auth.middleware';
import { validate } from '../common/utils';
import { validatedQuery } from '../common/http';
import * as mealsService from './meals.service';

const dishParams = validate(idParamsSchema('dishId'), 'params');
const mealParams = validate(idParamsSchema('mealId'), 'params');

const router = Router();
router.use(authenticateJwt);

router.get('/dishes', validate(listMealDishesSchema, 'query'), async (req, res) => {
  const { userId } = req.user!;
  res.json(await mealsService.listDishes(userId, validatedQuery<ListMealDishesParams>(req)));
});

router.post('/dishes', validate(createMealDishSchema), async (req, res) => {
  const { userId } = req.user!;
  res.status(201).json(await mealsService.createDish(userId, req.body));
});

router.post('/dishes/bulk', validate(createMealDishesBulkSchema), async (req, res) => {
  const { userId } = req.user!;
  res.status(201).json(await mealsService.createDishesBulk(userId, req.body));
});

router.patch('/dishes/:dishId', dishParams, validate(updateMealDishSchema), async (req, res) => {
  const { userId } = req.user!;
  res.json(await mealsService.updateDish(userId, req.params.dishId as string, req.body));
});

router.post('/dishes/:dishId/pause', dishParams, async (req, res) => {
  const { userId } = req.user!;
  res.json(await mealsService.setDishPaused(userId, req.params.dishId as string, true));
});

router.post('/dishes/:dishId/unpause', dishParams, async (req, res) => {
  const { userId } = req.user!;
  res.json(await mealsService.setDishPaused(userId, req.params.dishId as string, false));
});

router.delete('/dishes/:dishId', dishParams, async (req, res) => {
  const { userId } = req.user!;
  await mealsService.deleteDish(userId, req.params.dishId as string);
  res.status(204).send();
});

router.get('/suggestion', validate(mealSuggestionSchema, 'query'), async (req, res) => {
  const { userId } = req.user!;
  res.json(await mealsService.getSuggestion(userId, validatedQuery<MealSuggestionParams>(req)));
});

router.get('/entries', validate(listMealsSchema, 'query'), async (req, res) => {
  const { userId } = req.user!;
  res.json(await mealsService.listMeals(userId, validatedQuery<ListMealsParams>(req)));
});

router.post('/entries', validate(createMealSchema), async (req, res) => {
  const { userId } = req.user!;
  res.status(201).json(await mealsService.createMeal(userId, req.body));
});

router.put('/entries/:mealId', mealParams, validate(mealContentSchema), async (req, res) => {
  const { userId } = req.user!;
  res.json(await mealsService.replaceMeal(userId, req.params.mealId as string, req.body));
});

router.delete('/entries/:mealId', mealParams, async (req, res) => {
  const { userId } = req.user!;
  await mealsService.deleteMeal(userId, req.params.mealId as string);
  res.status(204).send();
});

router.post('/entries/:mealId/leftovers', mealParams, async (req, res) => {
  const { userId } = req.user!;
  res.json(await mealsService.markLeftovers(userId, req.params.mealId as string));
});

router.delete('/entries/:mealId/leftovers', mealParams, async (req, res) => {
  const { userId } = req.user!;
  res.json(await mealsService.unmarkLeftovers(userId, req.params.mealId as string));
});

router.get('/leftovers', async (req, res) => {
  const { userId } = req.user!;
  res.json(await mealsService.listLeftovers(userId));
});

router.get('/other-names', validate(mealOtherNamesSchema, 'query'), async (req, res) => {
  const { userId } = req.user!;
  res.json(await mealsService.listOtherNames(userId, validatedQuery<MealOtherNamesParams>(req)));
});

router.get('/settings', async (req, res) => {
  const { userId } = req.user!;
  res.json(await mealsService.getSettings(userId));
});

router.put('/settings', validate(updateMealSettingsSchema), async (req, res) => {
  const { userId } = req.user!;
  res.json(await mealsService.updateSettings(userId, req.body));
});

export default router;
