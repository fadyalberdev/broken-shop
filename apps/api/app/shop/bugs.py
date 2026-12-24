"""Switches for the planted bugs. They belong to one sandbox, so nobody else ever meets them."""

from fastapi import APIRouter
from pydantic import BaseModel

from app.db import SessionDep
from app.shop.cart import CartOut, ChangeDep, save_bag
from app.shop.models import Bug

router = APIRouter(prefix="/shop", tags=["bugs"])


class Switch(BaseModel):
    on: bool


@router.put("/bugs/{bug}")
def switch_bug(bug: Bug, wanted: Switch, session: SessionDep, sandbox: ChangeDep) -> CartOut:
    """The coupon starts again at one discount, so switching off also repairs the total."""
    others = [other for other in sandbox.bugs if other != bug]
    sandbox.bugs = [*others, bug] if wanted.on else others
    sandbox.coupon_times = 1
    return save_bag(session, sandbox, "bug.on" if wanted.on else "bug.off", bug=bug)
