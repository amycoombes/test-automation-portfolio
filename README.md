# Test automation portfolio

[![Playwright](https://github.com/amycoombes/test-automation-portfolio/actions/workflows/playwright.yml/badge.svg)](https://github.com/amycoombes/test-automation-portfolio/actions/workflows/playwright.yml) [![Selenium](https://github.com/amycoombes/test-automation-portfolio/actions/workflows/selenium.yml/badge.svg)](https://github.com/amycoombes/test-automation-portfolio/actions/workflows/selenium.yml)

How I take a test from "can we automate this?" to an approved, repeatable test, using SAP and Oracle Fusion requisitions as the worked case.

| Stage | Question it answers | Files |
|---|---|---|
| 1. [Application suitability](01-application-suitability) | Can the tool capture every type of object this application uses? | [Template](01-application-suitability/Application_Suitability_Analysis_TEMPLATE.xlsx) · [Example](01-application-suitability/Application_Suitability_Analysis_EXAMPLE.xlsx) |
| 2. [Test case feasibility](02-test-case-feasibility) | Is this test a good candidate, and should it be split? | [Template](02-test-case-feasibility/Test_Case_Feasibility_TEMPLATE.xlsx) · [Example](02-test-case-feasibility/Test_Case_Feasibility_EXAMPLE.xlsx) |
| 3. [Automated test case examples](Automated_Test_Case_Examples) | How does one scenario look in five tools, on SAP and Oracle? | [Playwright](Automated_Test_Case_Examples/Playwright) · [Selenium](Automated_Test_Case_Examples/Selenium) · [Worksoft](Automated_Test_Case_Examples/Worksoft) · [Panaya](Automated_Test_Case_Examples/Panaya) · [Tricentis Tosca](Automated_Test_Case_Examples/Tricentis_Tosca) |
| 4. [Business sign-off](04-business-sign-off) | Does the business owner accept the test? | [Template](04-business-sign-off/Business_Sign_Off_TEMPLATE.docx) · [Example](04-business-sign-off/Business_Sign_Off_EXAMPLE.docx) |
| 5. [Strategy and traceability](05-strategy-and-traceability) | What is tested where, and is every requirement covered? | [Test strategy](05-strategy-and-traceability/Test_Strategy.md) · [Traceability](05-strategy-and-traceability/Requirements_Traceability.md) |

All companies, applications and results in the examples are made up, apart from the Playwright and Selenium demo results.

## 1. Application suitability analysis

For automation leads and engineers looking at a new application. The engineer tries 36 object classes in the real application and records whether each can be captured, found again after a reload, acted on and read back. The workbook scores the coverage and gives a result. One critical class that cannot be automated is enough to stop.

![Object class results](docs/images/suitability-object-classes.png)

## 2. Test case feasibility assessment

For the engineer assigned a test, completed while running it by hand. Each step is checked for object capture, clear results, waits and human involvement, and the test is then checked against 16 best practices. **A wait longer than 3 hours splits the test**, and the workbook shows which steps belong to each part.

![Step walkthrough with a split](docs/images/feasibility-steps.png)

## 3. Automated test case examples

The same eight steps for SAP and Oracle Fusion in Playwright, Selenium, Worksoft Certify, Panaya and Tricentis Tosca. Each tool has a folder, with SAP and Oracle folders inside it. The [comparison](Automated_Test_Case_Examples) covers how each tool finds objects, waits, handles data and stores the requisition number.

The Playwright and Selenium tests run against a small demo app, so anyone can try them. They have not been run against live SAP or Oracle systems. The other three are build specifications.

[Playwright](Automated_Test_Case_Examples/Playwright) is written in TypeScript with page objects, and adds API tests for creating, submitting and refusing requisitions.

![Requisition found in the demo app](docs/images/selenium-saved-requisition.png)

## 4. Business sign-off

A two-page document in business language: what the test checks, what it does not cover, the evidence, the decision, and the checks before the test moves to the repository.

## 5. Strategy and traceability

A short [test strategy](05-strategy-and-traceability/Test_Strategy.md) and a [matrix](05-strategy-and-traceability/Requirements_Traceability.md) linking seven business requirements to their tests. GitHub checks on every change that the matrix matches the Playwright tests.
