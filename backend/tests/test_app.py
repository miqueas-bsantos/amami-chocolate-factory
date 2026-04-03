from pathlib import Path
import sys

from fastapi.testclient import TestClient


sys.path.append(str(Path(__file__).resolve().parents[2]))

from backend.app.main import app


def test_homepage_payload_contains_sections_and_featured_product():
    with TestClient(app) as client:
        response = client.get("/api/homepage")

    assert response.status_code == 200
    data = response.json()
    assert data["brand_name"] == "Amami Chocolate Factory"
    assert data["featured_product"]["slug"] == "rose-cloud-cake"
    assert len(data["sections"]) == 1
    assert len(data["sections"][0]["products"]) == 4
    assert data["has_more"] is True


def test_products_endpoint_paginates_results():
    with TestClient(app) as client:
        response = client.get("/api/products?page=2&page_size=4")

    assert response.status_code == 200
    data = response.json()
    assert data["section"]["id"] == "section-2"
    assert len(data["section"]["products"]) == 4
    assert data["next_page"] == 3


def test_cart_endpoint_rejects_unavailable_quantities():
    with TestClient(app) as client:
        response = client.post("/api/cart/items", json={"product_id": 10, "quantity": 50})

    assert response.status_code == 409


def test_checkout_creates_confirmed_order():
    with TestClient(app) as client:
        response = client.post(
            "/api/checkout",
            json={
                "customer_name": "Mique Santos",
                "customer_email": "mique@example.com",
                "customer_phone": "+55 11 99999-0000",
                "delivery_notes": "Please add a handwritten note.",
                "items": [
                    {"product_id": 1, "quantity": 1},
                    {"product_id": 2, "quantity": 2},
                ],
            },
        )

    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "confirmed"
    assert data["customer_name"] == "Mique Santos"
    assert data["order_number"].startswith("AM-")
    assert data["subtotal_cents"] == 9600
    assert len(data["items"]) == 2