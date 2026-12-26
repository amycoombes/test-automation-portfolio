# Requirements traceability: create a requisition

Each business requirement, the risk if it fails, and where it is tested. The requirements are made up for this portfolio.

| ID | Requirement | Risk if it fails | Scenario steps, all tools | Playwright screens | Playwright API |
|---|---|---|---|---|---|
| BR-01 | A requester can raise a requisition for an item that is not in the catalogue | High: purchasing stops | REQ-01 to REQ-06 | UI: SAP, Oracle | API: SAP, Oracle |
| BR-02 | The total is quantity x unit price | High: wrong spend is approved | REQ-05 | UI: SAP, Oracle | API: SAP, Oracle |
| BR-03 | The requester receives a requisition number | Medium: requests cannot be followed up | REQ-07 | UI: SAP, Oracle | API: SAP, Oracle |
| BR-04 | The item, quantity and price are saved as entered | High: the wrong goods are ordered | REQ-08 | UI: SAP, Oracle | API: SAP, Oracle |
| BR-05 | A submitted requisition goes for approval | High: spend without approval | REQ-08 | UI: SAP, Oracle | API: Oracle |
| BR-06 | A request with missing or invalid details is refused | Medium: rework for buyers | Not covered | UI: SAP, Oracle | API: SAP, Oracle |
| BR-07 | Connected systems must sign in before creating requisitions | High: unauthorised orders | Not applicable | Not applicable | API: SAP, Oracle |

"Scenario steps" are the REQ step IDs shared by Selenium, Worksoft, Panaya, Tosca and Playwright.

## Known gaps

- **BR-05, SAP API:** approval status is checked on the SAP screens only.
- **BR-04, screens:** the list shows the description and total, not the separate quantity and price. The API tests check those.
- **BR-06:** covered by Playwright only.
- **All rows:** proven on the demo app and demo server, not yet on SAP or Oracle.

## How this stays correct

Every Playwright test carries the ID of the requirement it covers, for example `@BR-02`. `npm run trace` compares those tags with this table. It fails if a requirement has no test or the two disagree, and GitHub runs it on every change. The scenario steps column is kept by hand.

To run the tests for one requirement:

```bash
npx playwright test --grep @BR-02
```
