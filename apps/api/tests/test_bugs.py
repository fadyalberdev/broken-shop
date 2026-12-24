"""Each check runs twice: it must come out right with the bug off, and wrong with the bug on."""

from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor
from typing import Any

import pytest

from app.shop.models import Bug
from tests.visitor import Visitor

FILM, NIGHT_FILM = "noon-200", "midnight-800"  # $14 and $16
Arrive = Callable[[], Visitor]


def switch(visitor: Visitor, bug: str, on: bool = True) -> Any:
    return visitor.ask("PUT", f"/{bug}", {"on": on}, part="/bugs")


def press_pay(visitor: Visitor, times: int, card: str = "works") -> Any:
    """Presses "Pay" several times at the same moment and returns the order afterwards."""
    order = visitor.ask("POST", part="/orders").json()
    path, body = f"/{order['id']}/pay", {"card": card, "attempt": order["next_attempt"]}
    with ThreadPoolExecutor(times) as presses:
        list(presses.map(lambda _: visitor.ask("POST", path, body, part="/orders"), range(times)))
    return visitor.ask("GET", f"/{order['id']}", part="/orders").json()


@pytest.mark.parametrize(("bug_on", "charged"), [(False, 1400), (True, 2800)])
def test_pressing_pay_twice(arrive: Arrive, bug_on: bool, charged: int) -> None:
    visitor = arrive()
    switch(visitor, "double_charge", bug_on)
    visitor.add(FILM)
    order = press_pay(visitor, times=2)
    assert (order["paid"], order["total_cents"]) == (True, 1400)
    assert order["charged_cents"] == charged


@pytest.mark.parametrize(("bug_on", "total"), [(False, 3780), (True, 3062)])
def test_editing_the_bag_after_the_coupon(arrive: Arrive, bug_on: bool, total: int) -> None:
    visitor = arrive()
    switch(visitor, "repeated_coupon", bug_on)
    visitor.add(FILM)
    assert visitor.ask("PUT", "/coupon", {"code": "KADR10"}).json()["total_cents"] == 1260
    visitor.ask("PUT", f"/items/{FILM}", {"quantity": 2})
    cart = visitor.ask("PUT", f"/items/{FILM}", {"quantity": 3}).json()
    assert cart["subtotal_cents"] == 4200
    assert cart["total_cents"] == total  # with the bug: 10% off, three times
    assert visitor.ask("POST", part="/orders").json()["total_cents"] == total


def test_adding_and_removing_also_repeat_the_coupon(arrive: Arrive) -> None:
    visitor = arrive()
    switch(visitor, "repeated_coupon")
    visitor.add(FILM)
    visitor.ask("PUT", "/coupon", {"code": "KADR10"})
    visitor.add(NIGHT_FILM)
    assert visitor.cart()["total_cents"] == 2430  # $30, twice 10% off
    visitor.ask("DELETE", f"/items/{NIGHT_FILM}")
    assert visitor.cart()["total_cents"] == 1021
    visitor.ask("PUT", "/coupon", {"code": "KADR10"})  # using it anew starts at one discount
    assert visitor.cart()["total_cents"] == 1260


def test_a_total_never_reaches_zero(arrive: Arrive) -> None:
    visitor = arrive()
    switch(visitor, "repeated_coupon")
    visitor.add(FILM)
    visitor.ask("PUT", "/coupon", {"code": "KADR10"})
    for _ in range(80):
        cart = visitor.ask("PUT", f"/items/{FILM}", {"quantity": 1}).json()
    assert cart["total_cents"] > 0


def test_switching_off_repairs_the_total_and_closes_the_checkout(arrive: Arrive) -> None:
    visitor = arrive()
    switch(visitor, "repeated_coupon")
    visitor.add(FILM)
    visitor.ask("PUT", "/coupon", {"code": "KADR10"})
    visitor.ask("PUT", f"/items/{FILM}", {"quantity": 2})
    order = visitor.ask("POST", part="/orders").json()
    assert switch(visitor, "repeated_coupon", on=False).json()["total_cents"] == 2520
    assert visitor.ask("GET", f"/{order['id']}", part="/orders").status_code == 404


def test_a_robot_cannot_be_charged_forever(arrive: Arrive) -> None:
    visitor = arrive()
    switch(visitor, "double_charge")
    visitor.add(FILM)
    assert press_pay(visitor, times=8)["charged_cents"] == 8 * 1400
    order = visitor.ask("GET", part="/events").json()[-1]["data"]["order"]
    for _ in range(20):
        last = visitor.ask("POST", f"/{order}/pay", {"card": "works", "attempt": 0}, part="/orders")
    assert last.json()["detail"] == "wrong_attempt"


def test_later_presses_leave_a_new_bag_alone(arrive: Arrive) -> None:
    visitor = arrive()
    switch(visitor, "double_charge")
    visitor.add(FILM)
    order = press_pay(visitor, times=1)
    visitor.add(FILM)
    visitor.ask("POST", f"/{order['id']}/pay", {"card": "works", "attempt": 0}, part="/orders")
    assert visitor.quantities() == {FILM: 1}


def test_bugs_are_off_for_a_new_visitor_and_never_reach_another_one(arrive: Arrive) -> None:
    careful, brave = arrive(), arrive()
    for bug in Bug:
        switch(brave, bug)
    assert brave.cart()["bugs"] == [bug.value for bug in Bug]
    assert careful.cart()["bugs"] == arrive().cart()["bugs"] == []

    careful.add(FILM)
    careful.ask("PUT", "/coupon", {"code": "KADR10"})
    careful.ask("PUT", f"/items/{FILM}", {"quantity": 3})
    order = press_pay(careful, times=4)
    assert order["total_cents"] == order["charged_cents"] == 3780


def test_a_switch_works_alone_and_only_known_ones_exist(arrive: Arrive) -> None:
    visitor = arrive()
    switch(visitor, "double_charge")
    switch(visitor, "double_charge")
    assert switch(visitor, "broken_arabic").json()["bugs"] == ["double_charge", "broken_arabic"]
    assert switch(visitor, "double_charge", on=False).json()["bugs"] == ["broken_arabic"]
    assert switch(visitor, "make_it_free").status_code == 422
    log = [(e["kind"], e["data"]) for e in visitor.ask("GET", part="/events").json()]
    assert log[-1] == ("bug.off", {"bug": "double_charge"})
