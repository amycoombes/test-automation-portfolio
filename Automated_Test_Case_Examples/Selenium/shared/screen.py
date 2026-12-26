"""Finds things on screen the way a user does, by visible text.

ERP web screens regenerate element ids, so ids are never hard-coded.
"""
import os
import re

from selenium.common.exceptions import StaleElementReferenceException
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait

TIMEOUT = int(os.getenv("REQ_TIMEOUT", "30"))  # seconds, upper limit for any one wait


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
