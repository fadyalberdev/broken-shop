"""Adds the invented products. Safe to run again: existing products are left alone."""

from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from app.db import get_engine
from app.shop.models import Product

PRODUCTS = [
    {
        "slug": "halcyon-35",
        "name": "Halcyon 35 film camera",
        "description": "A small 35mm film camera with a fixed 40mm lens and a fully manual mode.",
        "price_cents": 28900,
    },
]


def seed(session: Session) -> None:
    session.execute(
        insert(Product).values(PRODUCTS).on_conflict_do_nothing(index_elements=["slug"])
    )
    session.commit()


if __name__ == "__main__":
    with Session(get_engine()) as session:
        seed(session)
