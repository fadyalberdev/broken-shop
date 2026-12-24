"""From a bag to a paid order. One attempt to pay is one payment, however often it is sent."""

from collections.abc import Sequence
from datetime import UTC, datetime

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.db import SessionDep
from app.shop.cart import (
    ChangeDep,
    CouponOut,
    LineOut,
    ReadDep,
    close_unpaid_order,
    read_cart,
)
from app.shop.events import EventOut, log, read_events
from app.shop.models import Bug, CartItem, Event, Order, OrderItem, Payment, Product, Sandbox
from app.shop.pretend_pay import PracticeCard, charge
from app.shop.router import ProductOut

router = APIRouter(prefix="/shop", tags=["orders"])

MAX_ATTEMPTS = 20


class OrderOut(BaseModel):
    id: int
    paid: bool
    items: list[LineOut]
    subtotal_cents: int
    coupon: CouponOut | None
    discount_cents: int
    total_cents: int
    next_attempt: int
    """Sent back with "Pay". Pressing twice sends the same number twice, so it counts once."""
    refused: bool
    """The last attempt did not go through."""
    charged_cents: int
    """What really left the card. It should be the total or nothing."""


class Pay(BaseModel):
    card: PracticeCard
    attempt: int = Field(ge=0, lt=MAX_ATTEMPTS)


def _find_order(session: Session, sandbox: Sandbox, order_id: int) -> Order:
    order = session.scalar(
        select(Order).where(Order.id == order_id, Order.sandbox_id == sandbox.id)
    )
    if order is None:
        raise HTTPException(status_code=404, detail="no_order")
    return order


def _payments(session: Session, order: Order) -> Sequence[Payment]:
    return session.scalars(
        select(Payment).where(Payment.order_id == order.id).order_by(Payment.attempt)
    ).all()


def _show(session: Session, order: Order) -> OrderOut:
    rows = session.execute(
        select(Product, OrderItem)
        .join(OrderItem, OrderItem.product_id == Product.id)
        .where(OrderItem.order_id == order.id)
        .order_by(Product.position, Product.id)
    ).all()
    payments = _payments(session, order)
    return OrderOut(
        id=order.id,
        paid=order.paid_at is not None,
        items=[
            LineOut(
                product=ProductOut.model_validate(product),
                quantity=item.quantity,
                line_cents=item.line_cents,
            )
            for product, item in rows
        ],
        subtotal_cents=order.subtotal_cents,
        coupon=CouponOut(code=order.coupon_code, percent_off=order.percent_off)
        if order.coupon_code and order.percent_off
        else None,
        discount_cents=order.discount_cents,
        total_cents=order.total_cents,
        next_attempt=len(payments),
        refused=bool(payments) and not payments[-1].succeeded,
        charged_cents=sum(p.amount_cents for p in payments if p.succeeded),
    )


@router.post("/orders", status_code=201)
def create_order(session: SessionDep, sandbox: ChangeDep) -> OrderOut:
    """Copies the bag into an order. The bag itself is only emptied after paying."""
    cart = read_cart(session, sandbox)
    items = [item for item in cart.items if not item.product.sold_out]
    if not items:
        raise HTTPException(status_code=409, detail="empty_cart")
    close_unpaid_order(session, sandbox)
    order = Order(
        sandbox_id=sandbox.id,
        subtotal_cents=cart.subtotal_cents,
        coupon_code=cart.coupon.code if cart.coupon else None,
        percent_off=cart.coupon.percent_off if cart.coupon else None,
        discount_cents=cart.discount_cents,
        total_cents=cart.total_cents,
    )
    session.add(order)
    session.flush()  # the database gives the order its number
    ids = {
        product.slug: product.id
        for product in session.scalars(
            select(Product).where(Product.slug.in_([item.product.slug for item in items]))
        )
    }
    session.add_all(
        OrderItem(
            order_id=order.id,
            product_id=ids[item.product.slug],
            quantity=item.quantity,
            line_cents=item.line_cents,
        )
        for item in items
    )
    log(session, sandbox, "order.created", order=order.id, total_cents=order.total_cents)
    session.commit()
    return _show(session, order)


@router.get("/orders/{order_id}")
def show_order(order_id: int, session: SessionDep, sandbox: ReadDep) -> OrderOut:
    return _show(session, _find_order(session, sandbox, order_id))


@router.post("/orders/{order_id}/pay")
def pay(order_id: int, wanted: Pay, session: SessionDep, sandbox: ChangeDep) -> OrderOut:
    order = _find_order(session, sandbox, order_id)
    payments = _payments(session, order)
    attempt = wanted.attempt
    already = order.paid_at is not None or any(p.attempt == attempt for p in payments)
    if Bug.double_charge in sandbox.bugs:  # PLANTED BUG: every press counts as a new attempt
        attempt, already = len(payments), False
    if already:
        log(session, sandbox, "payment.repeated", order=order.id, attempt=attempt)
        session.commit()
        return _show(session, order)
    if attempt != len(payments) or attempt >= MAX_ATTEMPTS:
        raise HTTPException(status_code=409, detail="wrong_attempt")

    products = select(OrderItem.product_id).where(OrderItem.order_id == order.id)
    if session.scalar(
        select(Product.id).where(Product.id.in_(products), Product.sold_out).limit(1)
    ):
        raise HTTPException(status_code=409, detail="sold_out")

    succeeded = charge(wanted.card)
    session.add(
        Payment(
            order_id=order.id,
            attempt=attempt,
            succeeded=succeeded,
            amount_cents=order.total_cents,
        )
    )
    log(
        session,
        sandbox,
        "payment.succeeded" if succeeded else "payment.refused",
        order=order.id,
        attempt=attempt,
        amount_cents=order.total_cents,
    )
    if succeeded and order.paid_at is None:
        order.paid_at = datetime.now(UTC)
        sandbox.coupon_code = None
        session.execute(
            delete(CartItem).where(
                CartItem.sandbox_id == sandbox.id, CartItem.product_id.in_(products)
            )
        )
    session.commit()
    return _show(session, order)


@router.get("/events", response_model=list[EventOut])
def show_events(session: SessionDep, sandbox: ReadDep) -> Sequence[Event]:
    return read_events(session, sandbox)
