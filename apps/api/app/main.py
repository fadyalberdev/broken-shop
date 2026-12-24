from fastapi import FastAPI

from app.shop.bugs import router as bugs_router
from app.shop.cart import router as cart_router
from app.shop.orders import router as orders_router
from app.shop.router import router as shop_router

app = FastAPI(title="Broken Shop API")
app.include_router(shop_router)
app.include_router(cart_router)
app.include_router(orders_router)
app.include_router(bugs_router)


@app.get("/health")
def health() -> dict[str, str]:
    """Says the server is awake. It does not touch the database."""
    return {"status": "ok"}
