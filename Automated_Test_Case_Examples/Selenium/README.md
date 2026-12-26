# Selenium: create a requisition

Python screen tests for the [shared scenario](..).

| Folder or file | What is in it |
|---|---|
| [`SAP`](SAP) | The SAP test, with all eight steps |
| [`Oracle`](Oracle) | The Oracle Fusion test, with all eight steps |
| [`shared/screen.py`](shared/screen.py) | Finds fields, buttons, messages and table rows by visible text |
| [`conftest.py`](conftest.py) | Browser, demo app, sign-in and screenshots |

## Run it

You need Python 3.10 or later and Chrome.

```bash
cd Automated_Test_Case_Examples/Selenium
pip install -r requirements.txt
pytest -v -s          # both systems
pytest -v -s SAP      # one system
```

Set `REQ_HEADED=1` to watch it. Screenshots are saved in `evidence/`, ready for the sign-off document.

## Run it on your own test systems

These tests have not been run on SAP or Oracle yet. Confirm the labels in each test first. Then set `REQ_TARGET=live` with `SAP_URL`, `SAP_USER` and `SAP_PASSWORD`, or the same three starting with `ORACLE_`. A live run creates a real requisition and does not cancel it. Single sign-on needs its own sign-in step.
