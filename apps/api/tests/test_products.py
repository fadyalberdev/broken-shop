import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import Settings
from app.seed import PRODUCTS, seed
from app.shop.models import Product


def test_reads_a_product_from_the_database(client: TestClient, session: Session) -> None:
    seed(session)
    response = client.get(f"/shop/products/{PRODUCTS[0]['slug']}")
    assert response.status_code == 200
    assert response.json() == PRODUCTS[0]


def test_a_price_change_in_the_database_is_returned(client: TestClient, session: Session) -> None:
    seed(session)
    product = session.scalars(select(Product)).one()
    product.price_cents = 12345
    session.commit()
    assert client.get(f"/shop/products/{product.slug}").json()["price_cents"] == 12345


def test_unknown_product_is_404(client: TestClient, session: Session) -> None:
    assert client.get("/shop/products/nothing").status_code == 404


def test_seeding_again_keeps_changes_and_adds_no_copies(session: Session) -> None:
    seed(session)
    product = session.scalars(select(Product)).one()
    product.price_cents = 1
    session.commit()
    seed(session)
    assert session.scalars(select(Product.price_cents)).all() == [1]


def test_database_refuses_a_price_of_zero(session: Session) -> None:
    session.add(Product(slug="free", name="Free", description="", price_cents=0))
    with pytest.raises(IntegrityError):
        session.commit()


def test_health_works_without_the_database(client: TestClient) -> None:
    assert client.get("/health").json() == {"status": "ok"}


@pytest.mark.parametrize("prefix", ["postgres://", "postgresql://", "postgresql+psycopg://"])
def test_accepts_the_urls_that_hosts_give(prefix: str) -> None:
    settings = Settings(database_url=prefix + "u:p@host/db")
    assert settings.database_url == "postgresql+psycopg://u:p@host/db"
