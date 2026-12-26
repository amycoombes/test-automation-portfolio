# Test automation portfolio

[![Playwright](https://github.com/amycoombes/test-automation-portfolio/actions/workflows/playwright.yml/badge.svg?branch=automation-showcase)](https://github.com/amycoombes/test-automation-portfolio/actions/workflows/playwright.yml) [![Selenium](https://github.com/amycoombes/test-automation-portfolio/actions/workflows/selenium.yml/badge.svg?branch=automation-showcase)](https://github.com/amycoombes/test-automation-portfolio/actions/workflows/selenium.yml)

This repository shows how an automated test is developed, from checking that an application can be automated to business sign-off. The worked example is one of the most common tests in any ERP system, creating a purchase requisition, built for SAP and Oracle Fusion in five widely used tools.

The files are on the [`automation-showcase`](https://github.com/amycoombes/test-automation-portfolio/tree/automation-showcase) branch, and the links below open them there.

**On this page:** [What test automation is](#what-is-test-automation) · [What this repository shows](#what-this-repository-shows) · [The process](#the-test-automation-process) · [Create requisition examples](#create-requisition-in-five-tools) · [Each stage in detail](#each-stage-in-detail)

## What is test automation?

Test automation uses software to run a test the way a person would: open the application, enter data, press buttons and compare the result with what was expected. Once built, the same test can run after every change, overnight or on several environments, and it records evidence each time.

It matters most in ERP systems such as SAP and Oracle. They are updated often, and a small change in one area can break purchasing, finance or payroll in another. Repeating every check by hand for each release is slow, so important checks get missed.

| Automate | Keep manual |
|---|---|
| Tests repeated every release | Tests run once or twice |
| Stable processes with clear expected results | Screens that are still being designed |
| Business-critical steps, such as orders and approvals | Usability and anything that needs judgement |

Automation does not replace testers. It takes over the repetition so they can spend time on new features, risk and investigation.

## What this repository shows

- **The decisions before any test is built:** templates that check whether an application, and then a single test, is worth automating.
- **The tests themselves:** the same requisition scenario in Playwright, Selenium, Worksoft Certify, Panaya and Tricentis Tosca, with separate SAP and Oracle versions.
- **The controls around them:** business sign-off, a test strategy, and requirements linked to tests.

The Playwright and Selenium tests run and pass against a small demo app, so anyone can try them. They have not been run against live SAP or Oracle systems. The Worksoft, Panaya and Tosca examples are build specifications, not native exports, and have not been run. All companies, applications and results in the other examples are made up.

## The test automation process

Stage names vary between teams, but most follow the same path. Each stage answers one question before the next begins.

```mermaid
flowchart LR
    A[1. Application<br/>suitability] --> B[2. Test case<br/>feasibility]
    B --> C[3. Build and<br/>prove the test]
    C --> D[4. Business<br/>sign-off]
    D --> E[5. Repository and<br/>regression runs]
    E -. application changes .-> B
```

| Stage | Question it answers | Who leads | In this repository |
|---|---|---|---|
| 1. Application suitability | Can the tool work with every type of object in this application? | Automation lead or engineer | [Template](https://github.com/amycoombes/test-automation-portfolio/blob/automation-showcase/01-application-suitability/Application_Suitability_Analysis_TEMPLATE.xlsx) · [Example](https://github.com/amycoombes/test-automation-portfolio/blob/automation-showcase/01-application-suitability/Application_Suitability_Analysis_EXAMPLE.xlsx) |
| 2. Test case feasibility | Is this test a good candidate, and should it be split? | Automation engineer | [Template](https://github.com/amycoombes/test-automation-portfolio/blob/automation-showcase/02-test-case-feasibility/Test_Case_Feasibility_TEMPLATE.xlsx) · [Example](https://github.com/amycoombes/test-automation-portfolio/blob/automation-showcase/02-test-case-feasibility/Test_Case_Feasibility_EXAMPLE.xlsx) |
| 3. Build and prove | Does the test pass when the application is right, and fail when it is wrong? | Automation engineer | [Automated test case examples](https://github.com/amycoombes/test-automation-portfolio/tree/automation-showcase/Automated_Test_Case_Examples) |
| 4. Business sign-off | Does the test check what the business needs? | Business owner | [Template](https://github.com/amycoombes/test-automation-portfolio/blob/automation-showcase/04-business-sign-off/Business_Sign_Off_TEMPLATE.docx) · [Example](https://github.com/amycoombes/test-automation-portfolio/blob/automation-showcase/04-business-sign-off/Business_Sign_Off_EXAMPLE.docx) |
| 5. Repository and regression | Is it run regularly, with an owner and a link to its requirement? | Automation lead | [Strategy](https://github.com/amycoombes/test-automation-portfolio/blob/automation-showcase/05-strategy-and-traceability/Test_Strategy.md) · [Traceability](https://github.com/amycoombes/test-automation-portfolio/blob/automation-showcase/05-strategy-and-traceability/Requirements_Traceability.md) |

## Create requisition in five tools

A purchase requisition is an internal request to buy something. The test asks for 5 monitors at 249.50 GBP, checks the total is 1,247.50 GBP, submits the request, stores the requisition number and confirms it was saved and sent for approval.

### What changes between SAP and Oracle

The business process is the same. The screens are not. These labels are starting points to confirm on your own system.

| Step | SAP S/4HANA (Fiori) | Oracle Fusion |
|---|---|---|
| Start | Create Own Item | Create Noncatalog Request |
| Main fields | Description, Material Group, Valuation Price, Plant | Item Description, Category Name, Price, Item Type |
| Submit | Order | Submit |
| Confirmation | Purchase requisition 0010185363 created | Requisition REQ-217397 submitted |
| Status | In Approval | Pending Approval |

### The same two steps in each tool

These extracts submit the requisition and store its number. They show SAP; the Oracle version of each is linked beside it.

**Playwright** (TypeScript) · [SAP](https://github.com/amycoombes/test-automation-portfolio/blob/automation-showcase/Automated_Test_Case_Examples/Playwright/SAP/create-requisition.ui.spec.ts) · [Oracle](https://github.com/amycoombes/test-automation-portfolio/blob/automation-showcase/Automated_Test_Case_Examples/Playwright/Oracle/create-requisition.ui.spec.ts)

```ts
const confirmation = await test.step('REQ-06 Submit', () => cart.submit());
const number = await test.step('REQ-07 Store the requisition number', async () => {
  const value = await confirmation.requisitionNumber();
  await evidence('REQ-07 confirmation');
  return value;
});
```

**Selenium** (Python) · [SAP](https://github.com/amycoombes/test-automation-portfolio/blob/automation-showcase/Automated_Test_Case_Examples/Selenium/SAP/test_sap_create_requisition.py) · [Oracle](https://github.com/amycoombes/test-automation-portfolio/blob/automation-showcase/Automated_Test_Case_Examples/Selenium/Oracle/test_oracle_create_requisition.py)

```python
# REQ-06 Submit the requisition
screen.click("Order")

# REQ-07 Store the requisition number from the confirmation
number = screen.message(r"Purchase requisition (\d{8,10}) created")
```

**Worksoft Certify** (process steps) · [SAP](https://github.com/amycoombes/test-automation-portfolio/blob/automation-showcase/Automated_Test_Case_Examples/Worksoft/SAP/Worksoft_SAP_Create_Requisition.xlsx) · [Oracle](https://github.com/amycoombes/test-automation-portfolio/blob/automation-showcase/Automated_Test_Case_Examples/Worksoft/Oracle/Worksoft_Oracle_Create_Requisition.xlsx)

| Window | Object | Action | Value |
|---|---|---|---|
| Cart | Order | Press | |
| Confirmation | Message | Wait for object | Contains 'Purchase requisition', up to 30 s |
| Confirmation | Message | Store | `<MessageText>` |
| System | Text | Extract text | Between 'Purchase requisition ' and ' created' into `<RequisitionNumber>` |

**Panaya** (script instructions) · [SAP](https://github.com/amycoombes/test-automation-portfolio/blob/automation-showcase/Automated_Test_Case_Examples/Panaya/SAP/Panaya_SAP_Create_Requisition.xlsx) · [Oracle](https://github.com/amycoombes/test-automation-portfolio/blob/automation-showcase/Automated_Test_Case_Examples/Panaya/Oracle/Panaya_Oracle_Create_Requisition.xlsx)

| Instruction | Screen element | Value |
|---|---|---|
| Click | Order | |
| Capture screen element | Success message | into `{MessageText}` |
| Validation | `{MessageText}` | Contains 'Purchase requisition' |
| Expression | `{RequisitionNumber}` | Text between 'Purchase requisition ' and ' created' |

**Tricentis Tosca** (TestCase steps) · [SAP](https://github.com/amycoombes/test-automation-portfolio/blob/automation-showcase/Automated_Test_Case_Examples/Tricentis_Tosca/SAP/Tosca_SAP_Create_Requisition.xlsx) · [Oracle](https://github.com/amycoombes/test-automation-portfolio/blob/automation-showcase/Automated_Test_Case_Examples/Tricentis_Tosca/Oracle/Tosca_Oracle_Create_Requisition.xlsx)

| Module | TestStepValue | Value | ActionMode |
|---|---|---|---|
| SAP \| Cart | Order | `{Click}` | Input |
| SAP \| Confirmation | Message | Purchase requisition * created | WaitOn |
| SAP \| Confirmation | Message | `Purchase requisition {XB[SAP_RequisitionNumber]} created` | Verify |

Playwright and Selenium are written as code. Worksoft, Panaya and Tosca are built from steps, with little or no code. See the [full comparison](https://github.com/amycoombes/test-automation-portfolio/tree/automation-showcase/Automated_Test_Case_Examples) for how each one finds objects, waits, handles data and is reviewed.

## Each stage in detail

### 1. Application suitability analysis

For automation leads and engineers looking at a new application. The engineer tries 36 object classes in the real application and records whether each can be captured, found again after a reload, acted on and read back. The workbook scores the coverage and gives a result. One critical class that cannot be automated is enough to stop.

![Object class results](https://github.com/amycoombes/test-automation-portfolio/raw/automation-showcase/docs/images/suitability-object-classes.png)

### 2. Test case feasibility assessment

For the engineer assigned a test, completed while running it by hand. Each step is checked for object capture, clear results, waits and human involvement, and the test is then checked against 16 best practices. **A wait longer than 3 hours splits the test**, and the workbook shows which steps belong to each part.

![Step walkthrough with a split](https://github.com/amycoombes/test-automation-portfolio/raw/automation-showcase/docs/images/feasibility-steps.png)

### 3. Automated test case examples

The same eight steps for SAP and Oracle Fusion in Playwright, Selenium, Worksoft Certify, Panaya and Tricentis Tosca. Each tool has a folder, with SAP and Oracle folders inside it. The [comparison](https://github.com/amycoombes/test-automation-portfolio/tree/automation-showcase/Automated_Test_Case_Examples) covers how each tool finds objects, waits, handles data and stores the requisition number.

[Playwright](https://github.com/amycoombes/test-automation-portfolio/tree/automation-showcase/Automated_Test_Case_Examples/Playwright) is written in TypeScript with page objects, and adds API tests for creating, submitting and refusing requisitions.

![Requisition found in the demo app](https://github.com/amycoombes/test-automation-portfolio/raw/automation-showcase/docs/images/selenium-saved-requisition.png)

### 4. Business sign-off

A two-page document in business language: what the test checks, what it does not cover, the evidence, the decision, and the checks before the test moves to the repository.

### 5. Strategy and traceability

A short [test strategy](https://github.com/amycoombes/test-automation-portfolio/blob/automation-showcase/05-strategy-and-traceability/Test_Strategy.md) and a [matrix](https://github.com/amycoombes/test-automation-portfolio/blob/automation-showcase/05-strategy-and-traceability/Requirements_Traceability.md) linking seven business requirements to their tests. GitHub checks on every change that the matrix matches the Playwright tests.
