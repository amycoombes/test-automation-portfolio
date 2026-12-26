import { expect, test as base, type APIRequestContext } from '@playwright/test';
import { connect } from '../shared/connect.ts';
import { LIVE, env } from '../shared/environment.ts';
import { EXPECTED_TOTAL, monitorRequest } from '../shared/test-data.ts';
import { OracleRequisitionApi } from './api-client.ts';

const alsoNeeds = ['ORACLE_PREPARER_EMAIL', 'ORACLE_BUSINESS_UNIT'];
const oracleApi = (context: APIRequestContext) =>
  new OracleRequisitionApi(
    context,
    LIVE ? env('ORACLE_PREPARER_EMAIL') : 'requester@example.com',
    LIVE ? env('ORACLE_BUSINESS_UNIT') : 'Demo Business Unit',
  );

const test = base.extend<{ oracle: OracleRequisitionApi; oracleSignedOut: OracleRequisitionApi }>({
  oracle: async ({}, use) => {
    const context = await connect('ORACLE', { signedIn: true, alsoNeeds });
    await use(oracleApi(context));
    await context.dispose();
  },
  oracleSignedOut: async ({}, use) => {
    const context = await connect('ORACLE', { signedIn: false, alsoNeeds });
    await use(oracleApi(context));
    await context.dispose();
  },
});

test.describe('Oracle Fusion API', () => {
  test(
    'a requisition can be created, submitted and read back',
    { tag: ['@BR-01', '@BR-02', '@BR-03', '@BR-04', '@BR-05'] },
    async ({ oracle }) => {
      const item = monitorRequest();
      const number = await oracle.raise(item);
      expect(number).toMatch(/\d+$/);

      // Submission can finish in the background, so check until the status changes.
      await expect
        .poll(async () => (await oracle.read(number)).status, { message: 'status after submitting' })
        .toBe('PENDING APPROVAL');

      const saved = await oracle.read(number);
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

  test('a quantity of zero is refused', { tag: '@BR-06' }, async ({ oracle }) => {
    const response = await oracle.create({ ...monitorRequest(), quantity: 0 });
    expect(response.status()).toBe(400);
  });

  test('a caller who is not signed in is refused', { tag: '@BR-07' }, async ({ oracleSignedOut }) => {
    const response = await oracleSignedOut.create(monitorRequest());
    expect(response.status()).toBe(401);
  });
});
