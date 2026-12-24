from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor
from typing import Any

import pytest
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.shop.events import MAX_EVENTS
from app.shop.models import Event, Order, Payment, Product
from tests.visitor import Visitor

CAMERA, FILM = "halcyon-35", "noon-200"
Arrive = Callable[[], Visitor]


def check_out(visitor: Visitor, *slugs: str) -> Any:
    visitor.add(*slugs)
    response = visitor.ask("POST", part="/orders")
    assert response.status_code == 201
    return response.json()


def pay(visitor: Visitor, order: Any, card: str = "works", attempt: int = 0) -> Any:
    return visitor.ask(
        "POST", f"/{order['id']}/pay", {"card": card, "attempt": attempt}, part="/orders"
    )


def show(visitor: Visitor, order: Any) -> Any:
    return visitor.ask("GET", f"/{order['id']}", part="/orders")


def kinds(visitor: Visitor) -> list[str]:
    return [event["kind"] for event in visitor.ask("GET", part="/events").json()]


def payments(session: Session) -> int:
    return session.scalar(select(func.count()).select_from(Payment)) or 0


def test_from_cart_to_paid(arrive: Arrive, session: Session) -> None:
    visitor = arrive()
    visitor.add(CAMERA)
    visitor.ask("PUT", "/coupon", {"code": "KADR10"})
    cart = visitor.add(FILM).json()
    order = visitor.ask("POST", part="/orders").json()
    assert order["paid"] is False
    for field in ("items", "subtotal_cents", "coupon", "discount_cents", "total_cents"):
        assert order[field] == cart[field]
    assert visitor.quantities() == {CAMERA: 1, FILM: 1}  # still there until it is paid

    paid = pay(visitor, order).json()
    assert paid["paid"] is True
    assert show(visitor, order).json() == paid
    assert session.scalars(select(Payment.amount_cents)).all() == [order["total_cents"]]
    assert visitor.quantities() == {}
    assert visitor.cart()["coupon"] is None
    assert kinds(visitor) == [
        "cart.added",
        "coupon.applied",
        "cart.added",
        "order.created",
        "payment.succeeded",
    ]


@pytest.mark.parametrize("card", ["works", "refused"])
def test_pay_pressed_many_times_at_once_is_one_payment(
    arrive: Arrive, session: Session, card: str
) -> None:
    visitor = arrive()
    order = check_out(visitor, CAMERA)
    with ThreadPoolExecutor(8) as presses:
        answers = list(presses.map(lambda _: pay(visitor, order, card), range(8)))
    assert [answer.status_code for answer in answers] == [200] * 8
    assert {answer.json()["paid"] for answer in answers} == {card == "works"}
    assert payments(session) == 1
    assert kinds(visitor).count("payment.repeated") == 7


def test_the_database_itself_refuses_a_second_payment_for_one_attempt(
    arrive: Arrive, session: Session
) -> None:
    order = check_out(arrive(), CAMERA)
    for _ in range(2):
        session.add(Payment(order_id=order["id"], attempt=0, succeeded=True, amount_cents=1))
    with pytest.raises(IntegrityError, match="payments_one_per_attempt"):
        session.commit()


def test_a_refused_card_can_be_followed_by_a_good_one(arrive: Arrive, session: Session) -> None:
    visitor = arrive()
    order = check_out(visitor, CAMERA)
    refused = pay(visitor, order, "refused").json()
    assert (refused["paid"], refused["refused"], refused["next_attempt"]) == (False, True, 1)
    assert visitor.quantities() == {CAMERA: 1}

    paid = pay(visitor, order, "works", attempt=1).json()
    assert (paid["paid"], paid["refused"]) == (True, False)
    pay(visitor, order, "works", attempt=2)  # paid is paid, whatever is sent later
    assert payments(session) == 2


def test_attempts_cannot_be_skipped_or_made_up(arrive: Arrive, session: Session) -> None:
    visitor = arrive()
    order = check_out(visitor, CAMERA)
    assert pay(visitor, order, attempt=5).json()["detail"] == "wrong_attempt"
    assert pay(visitor, order, attempt=-1).status_code == 422
    assert pay(visitor, order, card="4242424242424242").status_code == 422
    assert payments(session) == 0


def test_an_empty_bag_cannot_be_ordered(arrive: Arrive) -> None:
    response = arrive().ask("POST", part="/orders")
    assert (response.status_code, response.json()["detail"]) == (409, "empty_cart")


def test_changing_the_bag_closes_the_old_checkout(arrive: Arrive, session: Session) -> None:
    visitor = arrive()
    old = check_out(visitor, CAMERA)
    visitor.add(FILM)
    assert pay(visitor, old).json()["detail"] == "no_order"
    new = check_out(visitor, FILM)
    assert pay(visitor, new).json()["paid"] is True
    assert session.scalars(select(Order.id)).all() == [new["id"]]


def test_the_price_shown_is_the_price_paid(arrive: Arrive, session: Session) -> None:
    visitor = arrive()
    order = check_out(visitor, CAMERA)
    session.scalars(select(Product).where(Product.slug == CAMERA)).one().price_cents = 99900
    session.commit()
    assert pay(visitor, order).json()["total_cents"] == order["total_cents"]


def test_something_that_sells_out_before_paying_is_not_charged(
    arrive: Arrive, session: Session
) -> None:
    visitor = arrive()
    order = check_out(visitor, CAMERA)
    session.scalars(select(Product).where(Product.slug == CAMERA)).one().sold_out = True
    session.commit()
    assert pay(visitor, order).json()["detail"] == "sold_out"
    assert payments(session) == 0


def test_visitors_cannot_see_or_pay_each_others_orders(arrive: Arrive) -> None:
    first, second = arrive(), arrive()
    order = check_out(first, CAMERA)
    assert show(second, order).status_code == 404
    assert pay(second, order).status_code == 404
    assert kinds(second) == []
    assert show(first, order).json()["paid"] is False


def test_a_robot_cannot_fill_the_log(arrive: Arrive, session: Session) -> None:
    visitor = arrive()
    session.add_all(Event(sandbox_id=visitor.id, kind="x", data={}) for _ in range(MAX_EVENTS))
    session.commit()
    assert visitor.add(FILM).status_code == 429
    assert visitor.quantities() == {}
