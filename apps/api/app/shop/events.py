"""The activity log of a sandbox. The other projects read it to find out what happened."""

from collections.abc import Sequence
from datetime import datetime
from typing import Any

from fastapi import HTTPException
from pydantic import BaseModel, ConfigDict
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.shop.models import Event, Sandbox

MAX_EVENTS = 1000


class EventOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    created_at: datetime
    kind: str
    data: dict[str, Any]


def log(session: Session, sandbox: Sandbox, kind: str, **data: Any) -> None:
    """Saved together with the change itself: either both are there or neither is."""
    count = session.scalar(
        select(func.count()).select_from(Event).where(Event.sandbox_id == sandbox.id)
    )
    if count is not None and count >= MAX_EVENTS:  # nobody shops this much by hand
        raise HTTPException(status_code=429, detail="busy")
    session.add(Event(sandbox_id=sandbox.id, kind=kind, data=data))


def read_events(session: Session, sandbox: Sandbox) -> Sequence[Event]:
    return session.scalars(
        select(Event).where(Event.sandbox_id == sandbox.id).order_by(Event.id)
    ).all()
