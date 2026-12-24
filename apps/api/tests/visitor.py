from typing import Any

from fastapi.testclient import TestClient


class Visitor:
    def __init__(self, client: TestClient) -> None:
        self.client = client
        self.id = client.post("/shop/sandboxes").json()["id"]

    def ask(self, method: str, path: str = "", json: Any = None, part: str = "/cart") -> Any:
        return self.client.request(
            method, f"/shop{part}{path}", json=json, headers={"X-Sandbox-Id": self.id}
        )

    def add(self, *slugs: str) -> Any:
        return self.ask("POST", "/items", {"slugs": slugs})

    def cart(self) -> Any:
        return self.ask("GET").json()

    def quantities(self) -> dict[str, int]:
        return {item["product"]["slug"]: item["quantity"] for item in self.cart()["items"]}
