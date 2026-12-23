from fastapi import FastAPI

from app.shop.router import router as shop_router

app = FastAPI(title="Broken Shop API")
app.include_router(shop_router)


@app.get("/health")
def health() -> dict[str, str]:
    """Says the server is awake. It does not touch the database."""
    return {"status": "ok"}
