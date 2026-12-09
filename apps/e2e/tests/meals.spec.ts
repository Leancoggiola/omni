import { expect, test } from '../src/fixtures/test';
import { MealsPage } from '../src/pages/MealsPage';

const DISHES = ['Milanesas con puré', 'Fideos con tuco'];

test.describe('meals', () => {
  test('carga platos típicos, pide una sugerencia, la elige y aparece en el historial', async ({ page, freshUser }) => {
    await freshUser('comidas');
    const meals = new MealsPage(page);
    await meals.goto();

    for (const name of DISHES) await meals.typicalDish(name).click();
    await meals.addDishesButton(DISHES.length).click();
    await expect(meals.toast('Agregaste 2 platos')).toBeVisible();

    await meals.suggestButton().click();
    await expect(meals.chooseButton()).toBeVisible();
    const suggested = page.getByRole('heading', { level: 2, name: new RegExp(DISHES.join('|')) });
    const name = (await suggested.first().textContent())?.trim() ?? '';
    expect(DISHES).toContain(name);

    await meals.chooseButton().click();
    await expect(meals.registeredBadge()).toBeVisible();
    await expect(meals.changeButton()).toBeVisible();

    await meals.historyTab().click();
    await expect(page).toHaveURL(/\/meals\/history$/);
    await expect(page.getByRole('region', { name: /^Hoy/ })).toContainText(name);
  });
});
