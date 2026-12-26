"""Set-up shared by the SAP and Oracle tests: browser, demo app, sign-in and evidence."""
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import pytest
from selenium import webdriver

from shared.screen import Screen

HERE = Path(__file__).parent
LIVE = os.getenv("REQ_TARGET", "demo").lower() == "live"


@pytest.fixture(scope="session")
def demo_url():
    class Quiet(SimpleHTTPRequestHandler):
        def log_message(self, *_):
            pass

    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=HERE.parent / "demo-app"))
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
    folder = HERE / "evidence" / request.path.parent.name
    folder.mkdir(parents=True, exist_ok=True)
    for old in folder.glob("*.png"):
        old.unlink()
    yield lambda step: driver.save_screenshot(str(folder / f"{step}.png"))
    driver.save_screenshot(str(folder / "final-state.png"))


@pytest.fixture
def screen(driver):
    return Screen(driver)


@pytest.fixture
def open_application(driver, screen, demo_url):
    """Open the demo app or, for a live run, sign in to your own test system."""

    def open_it(system, user_label, password_label, sign_in_button):
        if not LIVE:
            driver.get(f"{demo_url}?app={system.lower()}")
            return
        needed = [f"{system}_{name}" for name in ("URL", "USER", "PASSWORD")]
        missing = [name for name in needed if not os.getenv(name)]
        if missing:
            pytest.skip(f"Live run needs: {', '.join(missing)}")
        url, user, password = (os.environ[name] for name in needed)
        driver.get(url)
        screen.enter(user_label, user)
        screen.enter(password_label, password)
        screen.click(sign_in_button)

    return open_it
