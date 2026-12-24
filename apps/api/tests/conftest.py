import os
from collections.abc import Callable, Iterator

import pytest

# Set before the app is imported, so tests can never reach the real database.
os.environ["SHOP_DATABASE_URL"] = os.environ.get(
    "SHOP_TEST_DATABASE_URL", "postgresql://shop:shop@127.0.0.1:5433/shop_test"
)

from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.db import get_engine
from app.main import app
from app.seed import seed
from tests.visitor import Visitor


@pytest.fixture(scope="session", autouse=True)
def tables() -> None:
    assert (get_engine().url.database or "").endswith("_test"), "refusing to wipe a real database"
    config = Config("alembic.ini")
    command.downgrade(config, "base")
    command.upgrade(config, "head")
    command.check(config)  # fails if the models and the migrations disagree


@pytest.fixture
def session() -> Iterator[Session]:
    with Session(get_engine()) as session:
        session.execute(
            text(
                "TRUNCATE products, coupons, sandboxes, cart_items,"
                " orders, order_items, payments, events RESTART IDENTITY"
            )
        )
        session.commit()
        yield session


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)


@pytest.fixture
def arrive(client: TestClient, session: Session) -> Callable[[], Visitor]:
    seed(session)
    return lambda: Visitor(client)
