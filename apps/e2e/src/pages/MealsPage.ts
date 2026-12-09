import type { Page } from '@playwright/test';

export class MealsPage {
  constructor(private readonly page: Page) {}

  readonly typicalDish = (name: string) =>
    this.page.getByRole('group', { name: 'Platos típicos' }).locator('label', { hasText: name });
  readonly addDishesButton = (count: number) =>
    this.page.getByRole('button', { name: count === 1 ? 'Agregar 1 plato' : `Agregar ${count} platos` });
  readonly suggestButton = () => this.page.getByRole('button', { name: 'Sugerime' });
  readonly chooseButton = () => this.page.getByRole('button', { name: 'La elijo' });
  readonly registeredBadge = () => this.page.getByText('Registrada', { exact: true });
  readonly changeButton = () => this.page.getByRole('button', { name: 'Cambiar', exact: true });
  readonly historyTab = () =>
    this.page.getByRole('radiogroup', { name: 'Secciones de Comidas' }).locator('label', { hasText: 'Historial' });
  readonly toast = (text: string | RegExp) => this.page.getByRole('alert').filter({ hasText: text });

  async goto() {
    await this.page.goto('/meals');
  }
}
