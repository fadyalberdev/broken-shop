import re

import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import select, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import Settings
from app.db import get_engine
from app.seed import PRODUCTS, SeedProduct, seed
from app.shop.models import Product


def test_reads_a_product_from_the_database(client: TestClient, session: Session) -> None:
    seed(session)
    response = client.get(f"/shop/products/{PRODUCTS[0]['slug']}")
    assert response.status_code == 200
    assert response.json() == PRODUCTS[0]


def test_lists_every_product_in_window_order(client: TestClient, session: Session) -> None:
    seed(session)
    assert client.get("/shop/products").json() == PRODUCTS


def test_an_empty_shop_is_an_empty_list(client: TestClient, session: Session) -> None:
    response = client.get("/shop/products")
    assert (response.status_code, response.json()) == (200, [])


@pytest.mark.parametrize("product", PRODUCTS, ids=lambda product: product["slug"])
def test_every_product_is_written_in_both_languages(product: SeedProduct) -> None:
    for text_ar in (product["name_ar"], product["description_ar"]):
        assert any("\u0600" <= letter <= "\u06ff" for letter in text_ar)
        sizes = re.findall(r".?\d×\d.?", text_ar)
        assert all(size[0] == "\u2066" and size[-1] == "\u2069" for size in sizes)
    for text_en in (product["name_en"], product["description_en"]):
        assert text_en.strip()
        assert not any("\u0600" <= letter <= "\u06ff" for letter in text_en)


def test_a_price_change_in_the_database_is_returned(client: TestClient, session: Session) -> None:
    seed(session)
    product = session.scalars(select(Product).where(Product.slug == "halcyon-35")).one()
    product.price_cents = 12345
    session.commit()
    assert client.get(f"/shop/products/{product.slug}").json()["price_cents"] == 12345


def test_unknown_product_is_404(client: TestClient, session: Session) -> None:
    assert client.get("/shop/products/nothing").status_code == 404


def test_seeding_again_refreshes_words_keeps_prices_and_adds_no_copies(session: Session) -> None:
    seed(session)
    product = session.scalars(select(Product).where(Product.slug == "halcyon-35")).one()
    product.price_cents = 1
    product.name_ar = "قديم"
    session.commit()
    seed(session)
    session.refresh(product)
    assert product.price_cents == 1
    assert product.name_ar == PRODUCTS[0]["name_ar"]
    assert len(session.scalars(select(Product)).all()) == len(PRODUCTS)


def test_the_live_product_survives_the_move_to_two_languages() -> None:
    config = Config("alembic.ini")
    command.downgrade(config, "5a4cdbf035f7")
    with get_engine().begin() as db:
        db.execute(text("TRUNCATE products RESTART IDENTITY"))
        db.execute(
            text(
                "INSERT INTO products (slug, name, description, price_cents)"
                " VALUES ('halcyon-35', 'Halcyon 35 film camera', 'Old words', 31550)"
            )
        )
    command.upgrade(config, "head")
    with Session(get_engine()) as session:
        seed(session)
        product = session.scalars(select(Product).where(Product.slug == "halcyon-35")).one()
        assert product.price_cents == 31550
        assert product.name_ar == PRODUCTS[0]["name_ar"]


@pytest.mark.parametrize(("category", "price"), [("cameras", 0), ("sandwiches", 100)])
def test_database_refuses_a_free_or_unknown_kind_of_product(
    session: Session, category: str, price: int
) -> None:
    session.add(
        Product(
            slug="odd",
            category=category,
            name_en="Odd",
            name_ar="غريب",
            description_en="",
            description_ar="",
            price_cents=price,
            position=1,
            sold_out=False,
        )
    )
    with pytest.raises(IntegrityError):
        session.commit()


def test_health_works_without_the_database(client: TestClient) -> None:
    assert client.get("/health").json() == {"status": "ok"}


@pytest.mark.parametrize("prefix", ["postgres://", "postgresql://", "postgresql+psycopg://"])
def test_accepts_the_urls_that_hosts_give(prefix: str) -> None:
    settings = Settings(database_url=prefix + "u:p@host/db")
    assert settings.database_url == "postgresql+psycopg://u:p@host/db"
