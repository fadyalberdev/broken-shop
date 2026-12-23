from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict
from sqlalchemy import select

from app.db import SessionDep
from app.shop.models import Product

router = APIRouter(prefix="/shop", tags=["shop"])


class ProductOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    slug: str
    name: str
    description: str
    price_cents: int


@router.get("/products/{slug}", response_model=ProductOut)
def read_product(slug: str, session: SessionDep) -> Product:
    product = session.scalar(select(Product).where(Product.slug == slug))
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return product
