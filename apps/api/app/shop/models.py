from datetime import datetime
from uuid import UUID, uuid4

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.db import Base

MAX_QUANTITY = 9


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
