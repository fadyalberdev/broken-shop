from datetime import datetime
from enum import StrEnum
from typing import Any
from uuid import UUID, uuid4

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    String,
    Text,
    UniqueConstraint,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import ARRAY, JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.db import Base

MAX_QUANTITY = 9


class Bug(StrEnum):
    """Mistakes planted on purpose. Each is off until a visitor switches it on for themselves."""

    double_charge = "double_charge"
    repeated_coupon = "repeated_coupon"
    broken_arabic = "broken_arabic"
    """Only the website shows this one: nothing in the API changes."""


class Product(Base):
    __tablename__ = "products"
    __table_args__ = (
        CheckConstraint("price_cents > 0", name="products_price_positive"),
        CheckConstraint(
            "category IN ('cameras', 'lenses', 'film', 'gear')", name="products_category_known"
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(80), unique=True)
    category: Mapped[str] = mapped_column(String(20))
    name_en: Mapped[str] = mapped_column(String(120))
    name_ar: Mapped[str] = mapped_column(String(120))
    description_en: Mapped[str] = mapped_column(Text)
    description_ar: Mapped[str] = mapped_column(Text)
    price_cents: Mapped[int]
    """Whole cents. Decimals would lose money when added up."""
    position: Mapped[int]
    """Where the product stands in the shop window. Smaller comes first."""
    sold_out: Mapped[bool]
    """Yes or no, not a number: a shared stock count would let visitors affect each other."""


class Coupon(Base):
    __tablename__ = "coupons"
    __table_args__ = (CheckConstraint("percent_off BETWEEN 1 AND 100", name="coupons_percent"),)

    code: Mapped[str] = mapped_column(String(20), primary_key=True)
    percent_off: Mapped[int]


class Sandbox(Base):
    """One visitor's private copy of the shop. The id is random and works like a key."""

    __tablename__ = "sandboxes"

    id: Mapped[UUID] = mapped_column(primary_key=True, default=uuid4)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), index=True
    )
    coupon_code: Mapped[str | None] = mapped_column(ForeignKey("coupons.code"))
    """One place for one coupon, so it cannot be there twice."""
    coupon_times: Mapped[int] = mapped_column(server_default=text("1"))
    """How often the discount is taken off. Always 1, unless `repeated_coupon` is on."""
    bugs: Mapped[list[str]] = mapped_column(ARRAY(String(30)), server_default=text("'{}'"))
    """The planted bugs this one visitor has switched on. Nobody else is affected."""


class CartItem(Base):
    __tablename__ = "cart_items"
    __table_args__ = (
        CheckConstraint(f"quantity BETWEEN 1 AND {MAX_QUANTITY}", name="cart_items_quantity"),
    )

    sandbox_id: Mapped[UUID] = mapped_column(
        ForeignKey("sandboxes.id", ondelete="CASCADE"), primary_key=True
    )
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id"), primary_key=True)
    quantity: Mapped[int]


class Order(Base):
    """What was in the bag when the visitor went to pay. Prices are copied, so they never move."""

    __tablename__ = "orders"
    __table_args__ = (
        Index(
            "orders_one_unpaid", "sandbox_id", unique=True, postgresql_where=text("paid_at IS NULL")
        ),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    sandbox_id: Mapped[UUID] = mapped_column(
        ForeignKey("sandboxes.id", ondelete="CASCADE"), index=True
    )
    subtotal_cents: Mapped[int]
    coupon_code: Mapped[str | None] = mapped_column(String(20))
    percent_off: Mapped[int | None]
    discount_cents: Mapped[int]
    total_cents: Mapped[int]
    paid_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class OrderItem(Base):
    __tablename__ = "order_items"

    order_id: Mapped[int] = mapped_column(
        ForeignKey("orders.id", ondelete="CASCADE"), primary_key=True
    )
    product_id: Mapped[int] = mapped_column(ForeignKey("products.id"), primary_key=True)
    quantity: Mapped[int]
    line_cents: Mapped[int]


class Payment(Base):
    """One row for each attempt. The database itself refuses the same attempt twice."""

    __tablename__ = "payments"
    __table_args__ = (UniqueConstraint("order_id", "attempt", name="payments_one_per_attempt"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    order_id: Mapped[int] = mapped_column(ForeignKey("orders.id", ondelete="CASCADE"))
    attempt: Mapped[int]
    succeeded: Mapped[bool]
    amount_cents: Mapped[int]


class Event(Base):
    """The activity log: what happened in one sandbox, in order."""

    __tablename__ = "events"

    id: Mapped[int] = mapped_column(primary_key=True)
    sandbox_id: Mapped[UUID] = mapped_column(
        ForeignKey("sandboxes.id", ondelete="CASCADE"), index=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.clock_timestamp()
    )
    kind: Mapped[str] = mapped_column(String(40))
    data: Mapped[dict[str, Any]] = mapped_column(JSONB)
