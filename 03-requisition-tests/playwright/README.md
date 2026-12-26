# Playwright and TypeScript: create a requisition

Screen and API tests for the [shared scenario](..), on SAP and Oracle Fusion.

| Folder | What is in it |
|---|---|
| [`tests/ui`](tests/ui) | Create a requisition on screen, and check that an item without a price is refused |
| [`tests/api`](tests/api) | Create, submit and read back a requisition, plus refused requests |
| [`src/pages`](src/pages) | Page objects: one class per screen, shared by both applications |
| [`src/apps.ts`](src/apps.ts) | The labels, values and messages that differ between SAP and Oracle |
| [`src/api`](src/api) | One client per system, using its public API's addresses and field names |
| [`demo-server`](demo-server) | A practice server, so the tests run without SAP or Oracle |

## Run it

You need Node.js 22.18 or later.

```bash
cd 03-requisition-tests/playwright
npm ci
npx playwright install chromium
npm test
npx playwright show-report
```

`npm run test:ui` and `npm run test:api` run one layer. `npm run trace` checks the tests against the [traceability matrix](../../05-strategy-and-traceability/Requirements_Traceability.md). The report holds a screenshot for each key step.

## Run it on your own test systems

These tests have not been run on SAP or Oracle yet. Before you do, confirm the labels in `src/apps.ts` and the organisation values in `src/api`, such as plant and category. Then set `REQ_TARGET=live` and:

| Tests | Environment variables |
|---|---|
| SAP screens | `SAP_URL`, `SAP_USER`, `SAP_PASSWORD` |
| Oracle screens | `ORACLE_URL`, `ORACLE_USER`, `ORACLE_PASSWORD` |
| SAP API | `SAP_API_URL`, `SAP_API_USER`, `SAP_API_PASSWORD` |
| Oracle API | `ORACLE_API_URL`, `ORACLE_API_USER`, `ORACLE_API_PASSWORD`, `ORACLE_PREPARER_EMAIL`, `ORACLE_BUSINESS_UNIT` |

Tests without their settings are skipped. Live runs create real requisitions and do not cancel them. Single sign-on needs its own sign-in step.

## Sources

- [SAP: Create a Purchase Requisition](https://help.sap.com/docs/SAP_S4HANA_CLOUD/bb9f1469daf04bd894ab2167f8132a1a/7aa61fdeb97d46668c079b6d317ddfa0.html)
- [Oracle: Manage Requisitions by Users](https://docs.oracle.com/en/cloud/saas/procurement/25d/fapra/use_case_manage_requisitions_by_users.html)
