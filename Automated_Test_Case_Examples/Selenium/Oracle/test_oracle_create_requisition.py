"""Create a requisition in Oracle Fusion with Selenium.

    pytest Oracle                    run against the demo app (default)
    REQ_TARGET=live pytest Oracle    run against your own Oracle TEST system

A live run creates a real requisition and needs ORACLE_URL, ORACLE_USER and
ORACLE_PASSWORD. Button, field and message texts are starting points: confirm them
on your own system, because they vary by release, configuration and language.
"""
from datetime import date, timedelta
from uuid import uuid4

QUANTITY, PRICE, CURRENCY = "5", "249.50", "GBP"
EXPECTED_TOTAL = "1,247.50 GBP"


def test_create_requisition(screen, open_application, evidence):
    description = f"AUTOTEST monitor {uuid4().hex[:8]}"  # unique, so runs never collide
    delivery = (date.today() + timedelta(days=14)).strftime("%d/%m/%Y")

    # REQ-01 Open the application: Purchase Requisitions (New)
    open_application("ORACLE", user_label="User ID", password_label="Password", sign_in_button="Sign In")

    # REQ-02 Start a free-text request
    screen.click("Create Noncatalog Request")

    # REQ-03 Enter the item details
    screen.enter("Item Description", description)
    screen.enter("Item Type", "Goods")
    screen.enter("Category Name", "Office Equipment")
    screen.enter("Quantity", QUANTITY)
    screen.enter("UOM", "Each")
    screen.enter("Price", PRICE)
    screen.enter("Currency", CURRENCY)
    screen.enter("Requested Delivery Date", delivery)
    evidence("REQ-03-item-details")

    # REQ-04 Add the item to the cart and open the cart
    screen.click("Add to Cart")
    screen.click("View Cart")

    # REQ-05 Check the cart total is quantity x price
    cart_row = screen.row(description)
    assert EXPECTED_TOTAL in cart_row, f"Cart should show {EXPECTED_TOTAL}, but shows: {cart_row}"
    evidence("REQ-05-cart")

    # REQ-06 Submit the requisition
    screen.click("Submit")

    # REQ-07 Store the requisition number from the confirmation
    number = screen.message(r"Requisition ([A-Z0-9-]*\d+) submitted")
    evidence("REQ-07-confirmation")

    # REQ-08 Find it in the requester's list and check what was saved
    screen.click("My Recent Requisitions")
    saved = screen.row(number)
    for expected in (description, EXPECTED_TOTAL, "Pending Approval"):
        assert expected in saved, f"{number} should show {expected}, but shows: {saved}"
    evidence("REQ-08-saved-requisition")
    print(f"Created Oracle requisition {number}")
