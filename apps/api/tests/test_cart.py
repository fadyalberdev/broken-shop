from collections.abc import Callable
from concurrent.futures import ThreadPoolExecutor
from datetime import UTC, datetime, timedelta
from typing import Any
from uuid import UUID, uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.seed import seed
from app.shop.cart import MAX_NEW_SANDBOXES_A_MINUTE, SANDBOX_LIFE
from app.shop.models import CartItem, Product, Sandbox

CAMERA, FILM, SOLD_OUT = "halcyon-35", "noon-200", "boxwood-66"


class Visitor:
    def __init__(self, client: TestClient) -> None:
        self.client = client
        self.id = client.post("/shop/sandboxes").json()["id"]

    def ask(self, method: str, path: str = "", json: Any = None) -> Any:
        return self.client.request(
            method, f"/shop/cart{path}", json=json, headers={"X-Sandbox-Id": self.id}
        )

    def add(self, *slugs: str) -> Any:
        return self.ask("POST", "/items", {"slugs": slugs})

    def cart(self) -> Any:
        return self.ask("GET").json()

    def quantities(self) -> dict[str, int]:
        return {item["product"]["slug"]: item["quantity"] for item in self.cart()["items"]}


@pytest.fixture
def arrive(client: TestClient, session: Session) -> Callable[[], Visitor]:
    seed(session)
    return lambda: Visitor(client)


def price(session: Session, slug: str) -> int:
    return session.scalars(select(Product.price_cents).where(Product.slug == slug)).one()


def test_a_new_cart_is_empty_and_costs_nothing(arrive: Callable[[], Visitor]) -> None:
    assert arrive().cart() == {
        "items": [],
        "count": 0,
        "subtotal_cents": 0,
        "coupon": None,
        "discount_cents": 0,
        "total_cents": 0,
    }


def test_add_change_and_remove(arrive: Callable[[], Visitor], session: Session) -> None:
    visitor = arrive()
    visitor.add(FILM)
    cart = visitor.add(CAMERA, FILM).json()
    assert visitor.quantities() == {CAMERA: 1, FILM: 2}
    assert cart["count"] == 3
    assert cart["total_cents"] == price(session, CAMERA) + 2 * price(session, FILM)

    assert visitor.ask("PUT", f"/items/{FILM}", {"quantity": 5}).status_code == 200
    assert visitor.quantities() == {CAMERA: 1, FILM: 5}
    for _ in range(2):  # removing twice is not an error
        assert visitor.ask("DELETE", f"/items/{FILM}").status_code == 200
    assert visitor.quantities() == {CAMERA: 1}


def test_visitors_never_see_or_change_each_others_carts(arrive: Callable[[], Visitor]) -> None:
    first, second = arrive(), arrive()
    first.add(CAMERA)
    first.ask("PUT", "/coupon", {"code": "KADR10"})
    assert second.cart()["items"] == []
    assert second.cart()["coupon"] is None
    second.add(CAMERA)
    second.ask("DELETE", f"/items/{CAMERA}")
    assert first.quantities() == {CAMERA: 1}


def test_editing_the_cart_never_applies_the_coupon_twice(
    arrive: Callable[[], Visitor], session: Session
) -> None:
    visitor = arrive()
    visitor.add(CAMERA)

    def expect_ten_percent_off() -> None:
        cart = visitor.cart()
        assert cart["discount_cents"] == cart["subtotal_cents"] * 10 // 100
        assert cart["total_cents"] == cart["subtotal_cents"] - cart["discount_cents"]

    for code in ("KADR10", "KADR10", " kadr10 "):
        assert visitor.ask("PUT", "/coupon", {"code": code}).status_code == 200
        expect_ten_percent_off()
    visitor.add(FILM)
    expect_ten_percent_off()
    for quantity in (7, 3, 1):
        visitor.ask("PUT", f"/items/{FILM}", {"quantity": quantity})
        expect_ten_percent_off()
    visitor.ask("DELETE", f"/items/{FILM}")
    expect_ten_percent_off()
    assert visitor.cart()["subtotal_cents"] == price(session, CAMERA)

    visitor.ask("DELETE", "/coupon")
    assert visitor.cart()["total_cents"] == price(session, CAMERA)


def test_a_coupon_on_an_empty_cart_takes_nothing_off(arrive: Callable[[], Visitor]) -> None:
    cart = arrive().ask("PUT", "/coupon", {"code": "KADR10"}).json()
    assert (cart["discount_cents"], cart["total_cents"]) == (0, 0)


@pytest.mark.parametrize("code", ["NOPE", "", "KADR10; DROP TABLE coupons"])
def test_a_wrong_coupon_is_refused_and_changes_nothing(
    arrive: Callable[[], Visitor], code: str
) -> None:
    visitor = arrive()
    visitor.add(CAMERA)
    visitor.ask("PUT", "/coupon", {"code": "KADR10"})
    before = visitor.cart()
    response = visitor.ask("PUT", "/coupon", {"code": code})
    assert (response.status_code, response.json()["detail"]) == (404, "unknown_coupon")
    assert visitor.cart() == before


def test_part_of_a_cent_is_never_charged_or_lost(
    arrive: Callable[[], Visitor], session: Session
) -> None:
    session.scalars(select(Product).where(Product.slug == FILM)).one().price_cents = 1555
    session.commit()
    visitor = arrive()
    visitor.add(FILM)
    cart = visitor.ask("PUT", "/coupon", {"code": "KADR10"}).json()
    assert (cart["discount_cents"], cart["total_cents"]) == (155, 1400)


def test_sold_out_things_cannot_be_added(arrive: Callable[[], Visitor]) -> None:
    visitor = arrive()
    response = visitor.add(FILM, SOLD_OUT)
    assert (response.status_code, response.json()["detail"]) == (409, "sold_out")
    assert visitor.quantities() == {}  # all or nothing


def test_something_that_sells_out_in_the_cart_is_not_charged(
    arrive: Callable[[], Visitor], session: Session
) -> None:
    visitor = arrive()
    visitor.add(CAMERA, FILM)
    session.scalars(select(Product).where(Product.slug == CAMERA)).one().sold_out = True
    session.commit()
    cart = visitor.cart()
    assert cart["items"][0]["product"]["sold_out"] is True
    assert (cart["count"], cart["total_cents"]) == (1, price(session, FILM))
    assert visitor.ask("PUT", f"/items/{CAMERA}", {"quantity": 2}).status_code == 409
    visitor.ask("DELETE", f"/items/{CAMERA}")
    assert visitor.quantities() == {FILM: 1}


def test_nine_is_the_most_of_one_thing(arrive: Callable[[], Visitor]) -> None:
    visitor = arrive()
    visitor.add(FILM)
    visitor.ask("PUT", f"/items/{FILM}", {"quantity": 9})
    response = visitor.add(CAMERA, FILM)
    assert (response.status_code, response.json()["detail"]) == (409, "too_many")
    assert visitor.quantities() == {FILM: 9}


@pytest.mark.parametrize("quantity", [0, -1, 10, 1.5, "many", None])
def test_odd_quantities_are_refused(arrive: Callable[[], Visitor], quantity: Any) -> None:
    visitor = arrive()
    visitor.add(FILM)
    assert visitor.ask("PUT", f"/items/{FILM}", {"quantity": quantity}).status_code == 422
    assert visitor.quantities() == {FILM: 1}


def test_unknown_things_are_refused(arrive: Callable[[], Visitor]) -> None:
    visitor = arrive()
    assert visitor.add("sandwich").json()["detail"] == "unknown_product"
    assert visitor.ask("PUT", f"/items/{FILM}", {"quantity": 2}).json()["detail"] == "not_in_cart"
    assert visitor.add().status_code == 422


def test_quick_clicks_are_all_counted(arrive: Callable[[], Visitor]) -> None:
    visitor = arrive()
    with ThreadPoolExecutor(8) as clicks:
        answers = list(clicks.map(lambda _: visitor.add(FILM).status_code, range(8)))
    assert answers == [200] * 8
    assert visitor.quantities() == {FILM: 8}


@pytest.mark.parametrize(("sandbox_id", "status"), [(str(uuid4()), 404), ("guess", 422)])
def test_a_made_up_sandbox_does_not_open(
    client: TestClient, session: Session, sandbox_id: str, status: int
) -> None:
    response = client.get("/shop/cart", headers={"X-Sandbox-Id": sandbox_id})
    assert response.status_code == status


def test_old_sandboxes_close_and_are_then_removed(
    arrive: Callable[[], Visitor], session: Session
) -> None:
    old, fresh = arrive(), arrive()
    old.add(FILM)
    fresh.add(FILM)
    sandbox = session.get_one(Sandbox, UUID(old.id))
    sandbox.created_at = datetime.now(UTC) - SANDBOX_LIFE - timedelta(minutes=1)
    session.commit()
    assert old.ask("GET").json()["detail"] == "no_sandbox"
    assert old.add(FILM).status_code == 404

    arrive()
    assert session.scalar(select(func.count()).select_from(Sandbox)) == 2
    assert session.scalars(select(CartItem.sandbox_id)).all() == [UUID(fresh.id)]


def test_a_flood_of_new_sandboxes_is_stopped(client: TestClient, session: Session) -> None:
    session.add_all(Sandbox() for _ in range(MAX_NEW_SANDBOXES_A_MINUTE))
    session.commit()
    assert client.post("/shop/sandboxes").status_code == 429
