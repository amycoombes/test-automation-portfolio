# Automated test case examples

One scenario, creating a requisition, built in five tools for two ERP systems.

| Tool | SAP | Oracle Fusion |
|---|---|---|
| Playwright | [Screen test](Playwright/SAP/create-requisition.ui.spec.ts) · [API test](Playwright/SAP/create-requisition.api.spec.ts) | [Screen test](Playwright/Oracle/create-requisition.ui.spec.ts) · [API test](Playwright/Oracle/create-requisition.api.spec.ts) |
| Selenium | [Screen test](Selenium/SAP/test_sap_create_requisition.py) | [Screen test](Selenium/Oracle/test_oracle_create_requisition.py) |
| Worksoft Certify | [Process steps](Worksoft/SAP/Worksoft_SAP_Create_Requisition.xlsx) | [Process steps](Worksoft/Oracle/Worksoft_Oracle_Create_Requisition.xlsx) |
| Panaya | [Test steps and script](Panaya/SAP/Panaya_SAP_Create_Requisition.xlsx) | [Test steps and script](Panaya/Oracle/Panaya_Oracle_Create_Requisition.xlsx) |
| Tricentis Tosca | [TestCase design](Tricentis_Tosca/SAP/Tosca_SAP_Create_Requisition.xlsx) | [TestCase design](Tricentis_Tosca/Oracle/Tosca_Oracle_Create_Requisition.xlsx) |

The [`demo-app`](demo-app) folder holds the practice screens that Playwright and Selenium share.

## The scenario

| Step | Action | Check |
|---|---|---|
| REQ-01 | Open the application and sign in as a requester | Home page is ready |
| REQ-02 | Start a free-text request | Item form opens |
| REQ-03 | Enter 5 monitors at 249.50 GBP, delivery in 14 days | Fields keep their values |
| REQ-04 | Add to the cart and open it | Item is in the cart |
| REQ-05 | Read the cart total | 1,247.50 GBP |
| REQ-06 | Submit | No errors |
| REQ-07 | Store the requisition number | A number is returned |
| REQ-08 | Find that number in the requester's list | Description, total and approval status are right |

The SAP version uses the Fiori app *My Purchase Requisitions - New*. The Oracle version uses *Purchase Requisitions (New)* with a noncatalog request.

## What has been run

| Tool | Status, for both SAP and Oracle |
|---|---|
| Playwright | Screen and API tests run and pass against the demo app and server. Not yet run on SAP or Oracle |
| Selenium | Runs and passes against the demo app. Not yet run on SAP or Oracle |
| Worksoft Certify, Panaya, Tricentis Tosca | Build specifications, not run. Not native exports |

Screen labels, values and messages are starting points in all five. Confirm them on your own system.

## Comparison

| | Playwright | Selenium | Worksoft Certify | Panaya | Tricentis Tosca |
|---|---|---|---|---|---|
| How it is built | TypeScript code | Python code | Steps chosen from learned objects | Recorded, then edited in ScriptBuilder | Scanned modules dragged into a TestCase |
| How objects are found | Locators by role and label, written by the engineer | Locators written by the engineer | Objects stored in application maps | Captured during recording | Properties chosen in the scan |
| Waiting | Automatic before each action and check | `WebDriverWait` on a condition | Wait step on an object | Auto wait with a timeout | `WaitOn` ActionMode |
| Changing data | TypeScript values or a data file | Python values or a data file | Variables and recordsets | Parameters | Buffers, parameters, TestCase-Design |
| Storing the requisition number | Pattern match on the message | Pattern match on the message | Store, then extract text | Capture screen element, then an expression | `{XB[..]}` inside a Verify |
| SAP GUI for Windows | No, browser only | No, browser only | Yes | Yes | Yes |
| API testing | Built in | Needs another library | Not covered here | Not covered here | Not covered here |
| Reviewing changes | Text file, line by line in Git | Text file, line by line in Git | In the tool | In the tool | In the tool |
| Licence | Open source | Open source | Commercial | Commercial | Commercial |
| Suits | Web applications, and teams that want screen and API tests together | Web applications and teams that code | Business process tests across SAP and other packages | Teams already using Panaya for change analysis and testing | Mixed technology estates that want reusable modules |

"Suits" is a judgement, not a benchmark. Score each tool on your own application with the [suitability workbook](../01-application-suitability).

## Run the tests

See the [Playwright guide](Playwright) and the [Selenium guide](Selenium).

## Sources

- [Oracle: Create a Noncatalog Request](https://docs.oracle.com/en/cloud/saas/procurement/25d/oaprc/create-a-noncatalog-request.html)
- [SAP note 3356236: My Purchase Requisitions - New](https://userapps.support.sap.com/sap/support/knowledge/en/3356236)
- [Worksoft: Adding Steps to Processes](https://docs.worksoft.com/Worksoft_Certify/Certify_Processes/Adding_Steps_to_Processes.htm)
- [Panaya: Importing Tests From Files](https://success.panaya.com/docs/how-to-import-tests-from-files) and [Automation instructions](https://success.panaya.com/docs/automation-instruction)
- [Tricentis: Tosca ActionModes](https://docs.tricentis.com/tosca-2026.1/en-us/content/tbox/action_modes.htm)

Product names belong to their owners. This is an independent portfolio.
