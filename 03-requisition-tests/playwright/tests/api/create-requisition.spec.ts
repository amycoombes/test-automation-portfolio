import { expect, request, test as base, type APIRequestContext } from '@playwright/test';
import { OracleRequisitionApi } from '../../src/api/oracle-api.ts';
import { SapRequisitionApi } from '../../src/api/sap-api.ts';
import { DEMO_URL, LIVE, env, missing } from '../../src/environment.ts';
import { EXPECTED_TOTAL, monitorRequest } from '../../src/test-data.ts';

const LIVE_SETTINGS = {
  SAP: ['SAP_API_URL', 'SAP_API_USER', 'SAP_API_PASSWORD'],
  ORACLE: ['ORACLE_API_URL', 'ORACLE_API_USER', 'ORACLE_API_PASSWORD', 'ORACLE_PREPARER_EMAIL', 'ORACLE_BUSINESS_UNIT'],
};

async function connect(system: 'SAP' | 'ORACLE', signedIn = true): Promise<APIRequestContext> {
  const unset = LIVE ? missing(LIVE_SETTINGS[system]) : [];
  base.skip(unset.length > 0, `Live run needs: ${unset.join(', ')}`);
  return request.newContext({
    baseURL: LIVE ? env(`${system}_API_URL`) : DEMO_URL,
    httpCredentials: signedIn
      ? {
          username: LIVE ? env(`${system}_API_USER`) : 'demo',
          password: LIVE ? env(`${system}_API_PASSWORD`) : 'demo',
          send: 'always',
        }
      : undefined,
  });
}

const sapApi = (context: APIRequestContext) => new SapRequisitionApi(context);
const oracleApi = (context: APIRequestContext) =>
  new OracleRequisitionApi(
    context,
    LIVE ? env('ORACLE_PREPARER_EMAIL') : 'requester@example.com',
    LIVE ? env('ORACLE_BUSINESS_UNIT') : 'Demo Business Unit',
  );

const test = base.extend<{
  sap: SapRequisitionApi;
  sapSignedOut: SapRequisitionApi;
  oracle: OracleRequisitionApi;
  oracleSignedOut: OracleRequisitionApi;
}>({
  sap: async ({}, use) => {
    const context = await connect('SAP');
    await use(sapApi(context));
    await context.dispose();
  },
  sapSignedOut: async ({}, use) => {
    const context = await connect('SAP', false);
    await use(sapApi(context));
    await context.dispose();
  },
  oracle: async ({}, use) => {
    const context = await connect('ORACLE');
    await use(oracleApi(context));
    await context.dispose();
  },
  oracleSignedOut: async ({}, use) => {
    const context = await connect('ORACLE', false);
    await use(oracleApi(context));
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
