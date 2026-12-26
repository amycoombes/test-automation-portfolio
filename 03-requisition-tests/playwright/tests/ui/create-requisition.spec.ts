import { expect, test } from '@playwright/test';
import { ORACLE, SAP } from '../../src/apps.ts';
import { LIVE, missing } from '../../src/environment.ts';
import { HomePage } from '../../src/pages/home-page.ts';
import { EXPECTED_TOTAL, monitorRequest } from '../../src/test-data.ts';

for (const app of [SAP, ORACLE]) {
  test.describe(`${app.name} screens`, () => {
    const prefix = app.key.toUpperCase();
    const unset = LIVE ? missing([`${prefix}_URL`, `${prefix}_USER`, `${prefix}_PASSWORD`]) : [];
    test.skip(unset.length > 0, `Live run needs: ${unset.join(', ')}`);

    test(
      'a requester can raise a free-text requisition',
      { tag: ['@BR-01', '@BR-02', '@BR-03', '@BR-04', '@BR-05'] },
      async ({ page }, testInfo) => {
        const item = monitorRequest();
        const home = new HomePage(page, app);
        const evidence = async (name: string) =>
          testInfo.attach(name, { body: await page.screenshot(), contentType: 'image/png' });

        await test.step('REQ-01 Open the application', () => home.open());
        const form = await test.step('REQ-02 Start a free-text request', () => home.startFreeTextRequest());
        await test.step('REQ-03 Enter the item details', async () => {
          await form.fill(item);
          await evidence('REQ-03 item details');
        });
        const cart = await test.step('REQ-04 Add to the cart and open it', async () => {
          await form.addToCart();
          return form.openCart();
        });
        await test.step('REQ-05 Check the total is quantity x price', async () => {
          await expect(cart.row(item.description)).toContainText(EXPECTED_TOTAL.onScreen);
          await evidence('REQ-05 cart');
        });
        const confirmation = await test.step('REQ-06 Submit', () => cart.submit());
        const number = await test.step('REQ-07 Store the requisition number', async () => {
          const value = await confirmation.requisitionNumber();
          await evidence('REQ-07 confirmation');
          return value;
        });
        await test.step('REQ-08 Check the saved requisition', async () => {
          const saved = (await confirmation.openList()).row(number);
          await expect(saved).toContainText(item.description);
          await expect(saved).toContainText(EXPECTED_TOTAL.onScreen);
          await expect(saved).toContainText(app.awaitingApproval);
          await evidence('REQ-08 saved requisition');
        });
      },
    );

    test('an item without a price is refused', { tag: '@BR-06' }, async ({ page }) => {
      const home = new HomePage(page, app);
      await home.open();
      const form = await home.startFreeTextRequest();
      await form.fill(monitorRequest());
      await form.field(app.priceField).clear();
      await form.addToCart();
      await expect(form.error).toContainText(app.priceField);
      await expect(page.getByRole('button', { name: 'View Cart' })).toBeHidden();
    });
  });
}
