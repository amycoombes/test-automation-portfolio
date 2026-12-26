import { expect, test as base } from '@playwright/test';
import { connect } from '../shared/connect.ts';
import { EXPECTED_TOTAL, monitorRequest } from '../shared/test-data.ts';
import { SapRequisitionApi } from './api-client.ts';

const test = base.extend<{ sap: SapRequisitionApi; sapSignedOut: SapRequisitionApi }>({
  sap: async ({}, use) => {
    const context = await connect('SAP', { signedIn: true });
    await use(new SapRequisitionApi(context));
    await context.dispose();
  },
  sapSignedOut: async ({}, use) => {
    const context = await connect('SAP', { signedIn: false });
    await use(new SapRequisitionApi(context));
    await context.dispose();
  },
});

test.describe('SAP API', () => {
  test(
    'a requisition can be created and read back',
    { tag: ['@BR-01', '@BR-02', '@BR-03', '@BR-04'] },
    async ({ sap }) => {
      const item = monitorRequest();
      const number = await sap.raise(item);
      expect(number).toMatch(/^\d{8,10}$/);

      const saved = await sap.read(number);
      expect(saved).toMatchObject({
        number,
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        currency: item.currency,
      });
      expect(saved.quantity * saved.unitPrice).toBeCloseTo(EXPECTED_TOTAL.value, 2);
    },
  );

  test('a quantity of zero is refused', { tag: '@BR-06' }, async ({ sap }) => {
    const response = await sap.create({ ...monitorRequest(), quantity: 0 });
    expect(response.status()).toBe(400);
  });

  test('a request without a CSRF token is refused', { tag: '@BR-07' }, async ({ sap }) => {
    const response = await sap.create(monitorRequest(), 'not-a-token');
    expect(response.status()).toBe(403);
  });

  test('a caller who is not signed in is refused', { tag: '@BR-07' }, async ({ sapSignedOut }) => {
    const response = await sapSignedOut.create(monitorRequest(), 'not-a-token');
    expect(response.status()).toBe(401);
  });
});
