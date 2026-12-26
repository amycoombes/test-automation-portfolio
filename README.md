# Test automation portfolio

How I take a test from "can we automate this?" to an approved, repeatable test, using SAP and Oracle Fusion requisitions as the worked case.

| Stage | Question it answers | Files |
|---|---|---|
| 1. [Application suitability](01-application-suitability) | Can the tool capture every type of object this application uses? | [Template](01-application-suitability/Application_Suitability_Analysis_TEMPLATE.xlsx) · [Example](01-application-suitability/Application_Suitability_Analysis_EXAMPLE.xlsx) |
| 2. [Test case feasibility](02-test-case-feasibility) | Is this test a good candidate, and should it be split? | [Template](02-test-case-feasibility/Test_Case_Feasibility_TEMPLATE.xlsx) · [Example](02-test-case-feasibility/Test_Case_Feasibility_EXAMPLE.xlsx) |
| 3. [Requisition tests](03-requisition-tests) | How does one scenario look in four tools? | [Selenium](03-requisition-tests/selenium/test_create_requisition.py) · [Worksoft](03-requisition-tests/worksoft/Worksoft_Create_Requisition.xlsx) · [Panaya](03-requisition-tests/panaya/Panaya_Create_Requisition.xlsx) · [Tricentis Tosca](03-requisition-tests/tricentis-tosca/Tosca_Create_Requisition.xlsx) |
| 4. [Business sign-off](04-business-sign-off) | Does the business owner accept the test? | [Template](04-business-sign-off/Business_Sign_Off_TEMPLATE.docx) · [Example](04-business-sign-off/Business_Sign_Off_EXAMPLE.docx) |

All companies, applications and results in the examples are made up, apart from the Selenium demo results.

## 1. Application suitability analysis

For automation leads and engineers looking at a new application. The engineer tries 36 object classes in the real application and records whether each can be captured, found again after a reload, acted on and read back. The workbook scores the coverage and gives a result. One critical class that cannot be automated is enough to stop.

![Object class results](docs/images/suitability-object-classes.png)

## 2. Test case feasibility assessment

For the engineer assigned a test, completed while running it by hand. Each step is checked for object capture, clear results, waits and human involvement, and the test is then checked against 16 best practices. **A wait longer than 3 hours splits the test**, and the workbook shows which steps belong to each part.

![Step walkthrough with a split](docs/images/feasibility-steps.png)

## 3. One requisition, four tools

The same eight steps for SAP and Oracle Fusion in Selenium, Worksoft Certify, Panaya and Tricentis Tosca. The [comparison](03-requisition-tests) covers how each tool finds objects, waits, handles data and stores the requisition number.

The Selenium test runs against a small demo app, so anyone can try it. It has not been run against live SAP or Oracle systems. The other three are build specifications.

![Requisition found in the demo app](docs/images/selenium-saved-requisition.png)

## 4. Business sign-off

A two-page document in business language: what the test checks, what it does not cover, the evidence, the decision, and the checks before the test moves to the repository.

## Planned next

Playwright and TypeScript: UI and API tests with the Page Object Model, plus a test strategy and requirements traceability.
