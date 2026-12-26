import type { Locator, Page } from '@playwright/test';
import type { RequisitionApp } from '../requisition-app.ts';
import { ConfirmationPage } from './confirmation-page.ts';

export class CartPage {
  readonly page: Page;
  readonly app: RequisitionApp;

  constructor(page: Page, app: RequisitionApp) {
    this.page = page;
    this.app = app;
  }

  row(description: string): Locator {
    return this.page.getByRole('row').filter({ hasText: description });
  }

  async submit(): Promise<ConfirmationPage> {
    await this.page.getByRole('button', { name: this.app.buttons.submit, exact: true }).click();
    return new ConfirmationPage(this.page, this.app);
  }
}
