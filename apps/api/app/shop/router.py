from collections.abc import Sequence

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict
from sqlalchemy import select

from app.db import SessionDep
from app.shop.models import Product

router = APIRouter(prefix="/shop", tags=["shop"])


class ProductOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    slug: str
    category: str
    name_en: str
    name_ar: str
    description_en: str
    description_ar: str
    price_cents: int
    sold_out: bool


@router.get("/products", response_model=list[ProductOut])
def list_products(session: SessionDep) -> Sequence[Product]:
    return session.scalars(select(Product).order_by(Product.position, Product.id)).all()


@router.get("/products/{slug}", response_model=ProductOut)
def read_product(slug: str, session: SessionDep) -> Product:
    product = session.scalar(select(Product).where(Product.slug == slug))
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return product
