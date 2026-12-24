"""Every visitor's private bag. The server works out all totals, in whole cents."""

from collections.abc import Sequence
from datetime import timedelta
from typing import Annotated, Any
from uuid import UUID

from fastapi import APIRouter, Depends, Header, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from app.db import SessionDep
from app.shop.events import log
from app.shop.models import MAX_QUANTITY, Bug, CartItem, Coupon, Order, Product, Sandbox
from app.shop.router import ProductOut

router = APIRouter(prefix="/shop", tags=["cart"])

SANDBOX_LIFE = timedelta(days=7)
MAX_NEW_SANDBOXES_A_MINUTE = 60


class SandboxOut(BaseModel):
    id: UUID


class LineOut(BaseModel):
    product: ProductOut
    quantity: int
    line_cents: int


class CouponOut(BaseModel):
    code: str
    percent_off: int


class CartOut(BaseModel):
    items: list[LineOut]
    count: int
    subtotal_cents: int
    coupon: CouponOut | None
    discount_cents: int
    total_cents: int
    bugs: list[Bug]


class AddItems(BaseModel):
    slugs: set[str] = Field(min_length=1, max_length=12)


class SetQuantity(BaseModel):
    quantity: int = Field(ge=1, le=MAX_QUANTITY)


class ApplyCoupon(BaseModel):
    code: str = Field(max_length=40)


SandboxId = Annotated[UUID, Header(alias="X-Sandbox-Id")]


def _find_sandbox(session: Session, sandbox_id: UUID, *, lock: bool) -> Sandbox:
    query = select(Sandbox).where(
        Sandbox.id == sandbox_id, Sandbox.created_at > func.now() - SANDBOX_LIFE
    )
    sandbox = session.scalar(query.with_for_update() if lock else query)
    if sandbox is None:
        raise HTTPException(status_code=404, detail="no_sandbox")
    return sandbox


def sandbox_to_read(session: SessionDep, sandbox_id: SandboxId) -> Sandbox:
    return _find_sandbox(session, sandbox_id, lock=False)


def sandbox_to_change(session: SessionDep, sandbox_id: SandboxId) -> Sandbox:
    """Locks the sandbox until the change is saved, so two quick clicks take turns."""
    return _find_sandbox(session, sandbox_id, lock=True)


ReadDep = Annotated[Sandbox, Depends(sandbox_to_read)]
ChangeDep = Annotated[Sandbox, Depends(sandbox_to_change)]


def close_unpaid_order(session: Session, sandbox: Sandbox) -> None:
    session.execute(delete(Order).where(Order.sandbox_id == sandbox.id, Order.paid_at.is_(None)))


def save_bag(session: Session, sandbox: Sandbox, kind: str, **data: Any) -> CartOut:
    """An unpaid order is a copy of the bag. When the bag changes, the old copy may not be paid."""
    close_unpaid_order(session, sandbox)
    log(session, sandbox, kind, **data)
    session.commit()
    return read_cart(session, sandbox)


def _save_edit(session: Session, sandbox: Sandbox, kind: str, **data: Any) -> CartOut:
    """For changes to what is in the bag."""
    if Bug.repeated_coupon in sandbox.bugs:  # PLANTED BUG: the discount is taken off once more
        sandbox.coupon_times += 1
    return save_bag(session, sandbox, kind, **data)


def read_cart(session: Session, sandbox: Sandbox) -> CartOut:
    """Totals are worked out fresh each time and never stored."""
    rows = session.execute(
        select(Product, CartItem.quantity)
        .join(CartItem, CartItem.product_id == Product.id)
        .where(CartItem.sandbox_id == sandbox.id)
        .order_by(Product.position, Product.id)
    ).all()
    items = [
        LineOut(
            product=ProductOut.model_validate(product),
            quantity=quantity,
            line_cents=0 if product.sold_out else product.price_cents * quantity,
        )
        for product, quantity in rows
    ]
    coupon = session.get(Coupon, sandbox.coupon_code) if sandbox.coupon_code else None
    subtotal = sum(item.line_cents for item in items)
    discount = 0
    if coupon:
        for _ in range(sandbox.coupon_times):  # part of a cent is dropped
            discount += (subtotal - discount) * coupon.percent_off // 100
    return CartOut(
        items=items,
        count=sum(item.quantity for item in items if not item.product.sold_out),
        subtotal_cents=subtotal,
        coupon=CouponOut(code=coupon.code, percent_off=coupon.percent_off) if coupon else None,
        discount_cents=discount,
        total_cents=subtotal - discount,
        bugs=[bug for bug in Bug if bug in sandbox.bugs],
    )


def _products(session: Session, slugs: set[str]) -> Sequence[Product]:
    products = session.scalars(select(Product).where(Product.slug.in_(slugs))).all()
    if len(products) != len(slugs):
        raise HTTPException(status_code=404, detail="unknown_product")
    if any(product.sold_out for product in products):
        raise HTTPException(status_code=409, detail="sold_out")
    return products


@router.post("/sandboxes", status_code=201)
def create_sandbox(session: SessionDep) -> SandboxOut:
    """Also throws away sandboxes that are past their time, so none is kept for long."""
    session.execute(delete(Sandbox).where(Sandbox.created_at <= func.now() - SANDBOX_LIFE))
    recent = session.scalar(
        select(func.count())
        .select_from(Sandbox)
        .where(Sandbox.created_at > func.now() - timedelta(minutes=1))
    )
    if recent is not None and recent >= MAX_NEW_SANDBOXES_A_MINUTE:
        session.commit()
        raise HTTPException(status_code=429, detail="busy")
    sandbox = Sandbox()
    session.add(sandbox)
    session.commit()
    return SandboxOut(id=sandbox.id)


@router.get("/cart")
def show_cart(session: SessionDep, sandbox: ReadDep) -> CartOut:
    return read_cart(session, sandbox)


@router.post("/cart/items")
def add_items(wanted: AddItems, session: SessionDep, sandbox: ChangeDep) -> CartOut:
    """Adds one of each. Either all of them go in or none do."""
    for product in _products(session, wanted.slugs):
        item = session.get(CartItem, (sandbox.id, product.id))
        if item is None:
            session.add(CartItem(sandbox_id=sandbox.id, product_id=product.id, quantity=1))
        elif item.quantity == MAX_QUANTITY:
            raise HTTPException(status_code=409, detail="too_many")
        else:
            item.quantity += 1
    return _save_edit(session, sandbox, "cart.added", products=sorted(wanted.slugs))


def _item(session: Session, sandbox: Sandbox, slug: str) -> CartItem | None:
    return session.scalar(
        select(CartItem)
        .join(Product, Product.id == CartItem.product_id)
        .where(CartItem.sandbox_id == sandbox.id, Product.slug == slug)
    )


@router.put("/cart/items/{slug}")
def set_quantity(
    slug: str, wanted: SetQuantity, session: SessionDep, sandbox: ChangeDep
) -> CartOut:
    _products(session, {slug})
    item = _item(session, sandbox, slug)
    if item is None:
        raise HTTPException(status_code=404, detail="not_in_cart")
    item.quantity = wanted.quantity
    return _save_edit(session, sandbox, "cart.quantity_set", product=slug, quantity=wanted.quantity)


@router.delete("/cart/items/{slug}")
def remove_item(slug: str, session: SessionDep, sandbox: ChangeDep) -> CartOut:
    """Removing something that is already gone is fine: the result is the same."""
    item = _item(session, sandbox, slug)
    if item is None:
        return read_cart(session, sandbox)
    session.delete(item)
    return _save_edit(session, sandbox, "cart.removed", product=slug)


@router.put("/cart/coupon")
def apply_coupon(wanted: ApplyCoupon, session: SessionDep, sandbox: ChangeDep) -> CartOut:
    coupon = session.get(Coupon, wanted.code.strip().upper())
    if coupon is None:
        raise HTTPException(status_code=404, detail="unknown_coupon")
    sandbox.coupon_code = coupon.code
    sandbox.coupon_times = 1
    return save_bag(session, sandbox, "coupon.applied", code=coupon.code)


@router.delete("/cart/coupon")
def remove_coupon(session: SessionDep, sandbox: ChangeDep) -> CartOut:
    sandbox.coupon_code = None
    return save_bag(session, sandbox, "coupon.removed")
