import { expect, type Locator, type Page } from '@playwright/test';
import type { RequisitionApp } from '../requisition-app.ts';
import type { RequisitionItem } from '../test-data.ts';
import { CartPage } from './cart-page.ts';

export class ItemFormPage {
  readonly page: Page;
  readonly app: RequisitionApp;
  readonly error: Locator;

  constructor(page: Page, app: RequisitionApp) {
    this.page = page;
    this.app = app;
    this.error = page.getByRole('alert');
  }

  /** Fields are found by label, because ERP web screens regenerate element ids. */
  field(label: string): Locator {
    return this.page.getByLabel(label, { exact: true });
  }

  async fill(item: RequisitionItem): Promise<void> {
    for (const [label, value] of Object.entries(this.app.fields(item))) {
      await this.field(label).fill(value);
      await expect(this.field(label), `"${label}" keeps the value entered`).toHaveValue(value);
    }
  }

  async addToCart(): Promise<void> {
    await this.page.getByRole('button', { name: 'Add to Cart', exact: true }).click();
  }

  async openCart(): Promise<CartPage> {
    await this.page.getByRole('button', { name: 'View Cart', exact: true }).click();
    return new CartPage(this.page, this.app);
  }
}
