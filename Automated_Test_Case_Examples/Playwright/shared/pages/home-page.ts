import type { Page } from '@playwright/test';
import type { RequisitionApp } from '../requisition-app.ts';
import { DEMO_URL, LIVE, env } from '../environment.ts';
import { ItemFormPage } from './item-form-page.ts';

export class HomePage {
  readonly page: Page;
  readonly app: RequisitionApp;

  constructor(page: Page, app: RequisitionApp) {
    this.page = page;
    this.app = app;
  }

  async open(): Promise<void> {
    if (!LIVE) {
      await this.page.goto(`${DEMO_URL}/?app=${this.app.key}`);
      return;
    }
    const prefix = this.app.key.toUpperCase();
    const { user, password, button } = this.app.signIn;
    await this.page.goto(env(`${prefix}_URL`));
    await this.page.getByLabel(user, { exact: true }).fill(env(`${prefix}_USER`));
    await this.page.getByLabel(password, { exact: true }).fill(env(`${prefix}_PASSWORD`));
    await this.page.getByRole('button', { name: button, exact: true }).click();
  }

  async startFreeTextRequest(): Promise<ItemFormPage> {
    await this.page.getByRole('button', { name: this.app.buttons.start, exact: true }).click();
    return new ItemFormPage(this.page, this.app);
  }
}
