# Test strategy: requisitions in SAP and Oracle Fusion

A short strategy for the worked case in this portfolio. The project is made up.

## Aim

Show, before each release, that requesters can raise a correct requisition and that it goes for approval. Automate the checks that are repeated, and leave people the ones that need judgement.

## Scope

| In scope | Out of scope |
|---|---|
| Free-text requisitions in SAP and Oracle Fusion | Catalogue and supplier website orders |
| Totals, saved details, numbering and approval status | The approval decision and purchase order creation |
| Refusal of incomplete or unauthorised requests | Performance, security penetration and accessibility testing |

## What is tested where

| Layer | Used for | Tool | When it runs |
|---|---|---|---|
| API | Saved data, refused requests and sign-in. Fast and precise | Playwright | Every change |
| Screens | One full journey per application, and one refused request | Playwright, Selenium | Every change |
| Packaged tool | The same journey, for teams that own Worksoft, Panaya or Tosca | See the [comparison](../Automated_Test_Case_Examples) | Regression cycle |
| Manual | New features, usability and anything the feasibility sheet rejects | Test cases | As needed |

Detailed checks belong at API level. Screen tests are slower and break more easily, so they cover the journey and not every combination.

## Priorities

Risk decides the order: high-risk requirements are automated first and block a release if they fail. Ratings are in the [traceability matrix](Requirements_Traceability.md).

## From idea to repository

1. The application passes the [suitability analysis](../01-application-suitability).
2. The test case passes the [feasibility assessment](../02-test-case-feasibility). A wait over 3 hours splits the test.
3. The test is built, linked to its requirement and shown to fail when the application is wrong.
4. The business owner [signs it off](../04-business-sign-off).
5. The test joins the regression set, with a named owner.

## Rules for every test

- Creates its own data, with a unique description.
- Finds objects by label or visible text, never by a generated ID.
- Waits for a condition with an upper limit, never a fixed pause.
- Stores document numbers when it runs. None are typed in.
- Is not retried automatically. A test that passes only sometimes is a defect to fix.
- Holds no passwords. They come from the environment.

## Environments and data

| Environment | Use | Data |
|---|---|---|
| Demo server | Every change | Created by the test and lost when it stops |
| SAP and Oracle test systems | Regression, once connected | Test accounts only. Requisitions start with AUTOTEST so they can be found and cancelled |
| Production | Never | None |

## Release decision

| Ready to start | Ready to release |
|---|---|
| Build deployed and test accounts working | Every high-risk requirement has passed |
| Requirements agreed and in the matrix | Every other failure has an agreed decision and owner |
| Test data confirmed | Known gaps accepted by the business owner |

## Main risks

| Risk | Response |
|---|---|
| The demo server does not behave exactly like SAP or Oracle | Treat demo results as proof of the test, not of the application. Run on real test systems before sign-off |
| A vendor update changes labels or fields | Labels are held in one file per tool. Run the tests on the preview release |
| Test requisitions build up | Cancel AUTOTEST records regularly or after each data refresh |
