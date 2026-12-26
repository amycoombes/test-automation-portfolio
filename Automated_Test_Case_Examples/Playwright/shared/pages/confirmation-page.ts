import { expect, type Page } from '@playwright/test';
import type { RequisitionApp } from '../requisition-app.ts';
import { RequisitionListPage } from './requisition-list-page.ts';

export class ConfirmationPage {
  readonly page: Page;
  readonly app: RequisitionApp;

  constructor(page: Page, app: RequisitionApp) {
    this.page = page;
    this.app = app;
  }

  async requisitionNumber(): Promise<string> {
    const message = this.page.getByText(this.app.confirmation);
    await expect(message, 'a confirmation with a requisition number').toBeVisible();
    const number = (await message.innerText()).match(this.app.confirmation)?.[1];
    if (!number) throw new Error('The confirmation message has no requisition number');
    return number;
  }

  async openList(): Promise<RequisitionListPage> {
    await this.page.getByRole('button', { name: this.app.buttons.list, exact: true }).click();
    return new RequisitionListPage(this.page);
  }
}
