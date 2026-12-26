"""Create a requisition in SAP and in Oracle Fusion with Selenium.

The same business scenario is specified for Playwright, Worksoft, Panaya and Tosca in the
sibling folders. Step numbers (REQ-01 to REQ-08) match across all five.

    pytest                      run against the bundled demo app (default)
    REQ_TARGET=live pytest      run against your own SAP / Oracle TEST system

Live runs create a real requisition and need these environment variables:
    SAP_URL, SAP_USER, SAP_PASSWORD, ORACLE_URL, ORACLE_USER, ORACLE_PASSWORD
The button, field and message texts in SAP and ORACLE below are starting
points: confirm them on your own system, because they vary by release,
configuration and language.
"""
import os
import re
import threading
from dataclasses import dataclass
from datetime import date, timedelta
from decimal import Decimal
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from uuid import uuid4

import pytest
from selenium import webdriver
from selenium.common.exceptions import StaleElementReferenceException
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait

HERE = Path(__file__).parent
LIVE = os.getenv("REQ_TARGET", "demo").lower() == "live"
TIMEOUT = int(os.getenv("REQ_TIMEOUT", "30"))  # seconds, upper limit for any one wait


# --------------------------------------------------------------------------
# What differs between the two applications
# --------------------------------------------------------------------------
@dataclass(frozen=True)
class App:
    key: str
    start_button: str
    submit_button: str
    list_button: str
    description_field: str
    fields: dict            # label on screen -> value to enter
    date_field: str
    date_format: str
    number_pattern: str     # group 1 is the requisition number
    status: str
    login_labels: tuple     # user field, password field, sign-in button


QUANTITY, PRICE, CURRENCY = 5, Decimal("249.50"), "GBP"

SAP = App(
    key="sap",
    start_button="Create Own Item",
    submit_button="Order",
    list_button="My Purchase Requisitions",
    description_field="Description",
    fields={
        "Material Group": "L001",
        "Quantity": str(QUANTITY),
        "Unit": "EA",
        "Valuation Price": str(PRICE),
        "Currency": CURRENCY,
        "Plant": "1010",
    },
    date_field="Delivery Date",
    date_format="%d.%m.%Y",
    number_pattern=r"Purchase requisition (\d{8,10}) created",
    status="In Approval",
    login_labels=("User", "Password", "Log On"),
)

ORACLE = App(
    key="oracle",
    start_button="Create Noncatalog Request",
    submit_button="Submit",
    list_button="My Recent Requisitions",
    description_field="Item Description",
    fields={
        "Item Type": "Goods",
        "Category Name": "Office Equipment",
        "Quantity": str(QUANTITY),
        "UOM": "Each",
        "Price": str(PRICE),
        "Currency": CURRENCY,
    },
    date_field="Requested Delivery Date",
    date_format="%d/%m/%Y",
    number_pattern=r"Requisition ([A-Z0-9-]*\d+) submitted",
    status="Pending Approval",
    login_labels=("User ID", "Password", "Sign In"),
)


# --------------------------------------------------------------------------
# Screen helper: finds things the way a user does, by visible text.
# ERP web screens regenerate element ids, so ids are never hard-coded.
# --------------------------------------------------------------------------
class Screen:
    BUSY = (
        "[role=progressbar], .sapUiLocalBusyIndicator, #sapUiBusyIndicator, "
        "oj-progress-circle, oj-c-progress-circle"
    )

    def __init__(self, driver):
        self.driver = driver
        self.wait = WebDriverWait(
            driver, TIMEOUT, ignored_exceptions=[StaleElementReferenceException]
        )

    def ready(self):
        """Wait until no loading indicator is visible. No fixed sleeps."""
        self.wait.until(
            lambda d: not any(e.is_displayed() for e in d.find_elements(By.CSS_SELECTOR, self.BUSY)),
            "The application was still loading",
        )

    def _visible(self, xpath, what):
        self.ready()

        def one_match(driver):
            found = [e for e in driver.find_elements(By.XPATH, xpath) if e.is_displayed()]
            return found[0] if len(found) == 1 else False  # refuse to guess between matches

        return self.wait.until(one_match, f"Expected exactly one visible {what}")

    def click(self, text):
        self._visible(
            f'//*[self::button or self::a or @role="button"][normalize-space(.)="{text}"]',
            f'button "{text}"',
        ).click()

    def enter(self, label, value):
        caption = self._visible(
            f'//label[normalize-space(translate(., "*:", ""))="{label}"]', f'label "{label}"'
        )
        box = self.driver.find_element(By.ID, caption.get_attribute("for"))
        box.clear()
        box.send_keys(value)
        assert box.get_attribute("value") == value, f'"{label}" did not keep the value entered'

    def message(self, pattern):
        """Wait for a message matching the pattern and return its first group."""
        self.ready()
        match = self.wait.until(
            lambda d: re.search(pattern, d.find_element(By.TAG_NAME, "body").text),
            f"No message matching: {pattern}",
        )
        return match.group(1)

    def row(self, text):
        return self._visible(f'//tr[td[normalize-space(.)="{text}"]]', f'table row for "{text}"').text


# --------------------------------------------------------------------------
# Fixtures
# --------------------------------------------------------------------------
@pytest.fixture(scope="session")
def demo_url():
    class Quiet(SimpleHTTPRequestHandler):
        def log_message(self, *_):
            pass

    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=HERE / "demo-app"))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{server.server_port}/index.html"
    server.shutdown()


@pytest.fixture
def driver():
    options = webdriver.ChromeOptions()
    if os.getenv("REQ_HEADED") != "1":
        options.add_argument("--headless=new")
    options.add_argument("--window-size=1280,900")
    if os.getenv("REQ_NO_SANDBOX") == "1":  # only for containers that run as root
        options.add_argument("--no-sandbox")
    browser = webdriver.Chrome(options=options)
    yield browser
    browser.quit()


@pytest.fixture
def evidence(driver, request):
    """Save numbered screenshots to attach to the business sign-off document."""
    folder = HERE / "evidence" / request.node.callspec.id
    folder.mkdir(parents=True, exist_ok=True)
    for old in folder.glob("*.png"):
        old.unlink()
    yield lambda step: driver.save_screenshot(str(folder / f"{step}.png"))
    driver.save_screenshot(str(folder / "final-state.png"))


def open_application(app, driver, screen, demo_url):
    if not LIVE:
        driver.get(f"{demo_url}?app={app.key}")
        return
    prefix = app.key.upper()
    needed = [f"{prefix}_{name}" for name in ("URL", "USER", "PASSWORD")]
    missing = [name for name in needed if not os.getenv(name)]
    if missing:
        pytest.skip(f"Live run needs: {', '.join(missing)}")
    url, user, password = (os.environ[name] for name in needed)
    user_label, password_label, sign_in = app.login_labels
    driver.get(url)
    screen.enter(user_label, user)
    screen.enter(password_label, password)
    screen.click(sign_in)


# --------------------------------------------------------------------------
# The test
# --------------------------------------------------------------------------
@pytest.mark.parametrize("app", [SAP, ORACLE], ids=lambda app: app.key)
def test_create_requisition(app, driver, evidence, demo_url):
    screen = Screen(driver)
    description = f"AUTOTEST monitor {uuid4().hex[:8]}"  # unique, so runs never collide
    delivery = (date.today() + timedelta(days=14)).strftime(app.date_format)
    total = f"{QUANTITY * PRICE:,.2f} {CURRENCY}"

    # REQ-01 Open the application
    open_application(app, driver, screen, demo_url)

    # REQ-02 Start a free-text request
    screen.click(app.start_button)

    # REQ-03 Enter the item details
    screen.enter(app.description_field, description)
    for label, value in app.fields.items():
        screen.enter(label, value)
    screen.enter(app.date_field, delivery)
    evidence("REQ-03-item-details")

    # REQ-04 Add the item to the cart and open the cart
    screen.click("Add to Cart")
    screen.click("View Cart")

    # REQ-05 Check the cart total is quantity x price
    cart_row = screen.row(description)
    assert total in cart_row, f"Cart should show {total}, but shows: {cart_row}"
    evidence("REQ-05-cart")

    # REQ-06 Submit the requisition
    screen.click(app.submit_button)

    # REQ-07 Capture the requisition number from the confirmation
    number = screen.message(app.number_pattern)
    evidence("REQ-07-confirmation")

    # REQ-08 Find it in the requester's list and check what was saved
    screen.click(app.list_button)
    saved = screen.row(number)
    for expected in (description, total, app.status):
        assert expected in saved, f"{number} should show {expected}, but shows: {saved}"
    evidence("REQ-08-saved-requisition")
    print(f"{app.key}: created requisition {number}")
