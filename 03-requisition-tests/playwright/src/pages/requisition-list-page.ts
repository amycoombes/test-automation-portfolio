import type { Locator, Page } from '@playwright/test';

export class RequisitionListPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  row(requisitionNumber: string): Locator {
    return this.page
      .getByRole('row')
      .filter({ has: this.page.getByRole('cell', { name: requisitionNumber, exact: true }) });
  }
}
