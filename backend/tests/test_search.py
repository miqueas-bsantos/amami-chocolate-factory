from pathlib import Path
import sys

from fastapi.testclient import TestClient
import pytest


sys.path.append(str(Path(__file__).resolve().parents[2]))

from backend.app.auth import dependencies as auth_dependencies
from backend.app.main import app


class DummySettings:
    user_pool_client_id = "client-id"
    admin_group_name = "admin"
    issuer = "https://example.com/pool"


@pytest.fixture
def admin_headers(monkeypatch):
    monkeypatch.setattr(auth_dependencies, "get_cognito_settings", lambda: DummySettings())
    monkeypatch.setattr(
        auth_dependencies,
        "_decode_access_token",
        lambda _token, _settings: {
            "sub": "admin-123",
            "email": "admin@example.com",
            "name": "Lead Admin",
            "cognito:groups": ["admin", "ops"],
        },
    )
    return {"Authorization": "Bearer valid-token"}


def test_storefront_search_matches_products_with_trimmed_case_insensitive_query():
    with TestClient(app) as client:
        response = client.get("/api/products/search?q=%20ROSE%20")

    assert response.status_code == 200
    data = response.json()
    assert data["normalized_query"] == "rose"
    assert any(item["slug"] == "rose-cloud-cake" for item in data["items"])


def test_storefront_search_returns_empty_list_for_unknown_terms():
    with TestClient(app) as client:
        response = client.get("/api/products/search?q=does-not-exist")

    assert response.status_code == 200
    data = response.json()
    assert data["total_items"] == 0
    assert data["items"] == []


def test_storefront_search_rejects_blank_queries():
    with TestClient(app) as client:
        response = client.get("/api/products/search?q=%20%20")

    assert response.status_code == 400
    assert response.json()["detail"] == "A search query is required."


def test_manager_product_search_filters_admin_products(admin_headers):
    with TestClient(app) as client:
        client.app.state.admin_auth_config_error = None
        response = client.get("/api/admin/products?page=1&search=rose", headers=admin_headers)

    assert response.status_code == 200
    data = response.json()
    assert data["search_term"] == "rose"
    assert data["total_items"] >= 1
    assert any(item["slug"] == "rose-cloud-cake" for item in data["items"])


def test_manager_order_search_filters_admin_orders_by_customer_fields(admin_headers):
    with TestClient(app) as client:
        client.app.state.admin_auth_config_error = None
        detail_response = client.get("/api/admin/orders/1", headers=admin_headers)
        customer_email = detail_response.json()["customer_email"]
        response = client.get(f"/api/admin/orders?page=1&search={customer_email}", headers=admin_headers)

    assert response.status_code == 200
    data = response.json()
    assert data["search_term"] == customer_email
    assert data["total_items"] >= 1
    assert any(item["customer_email"] == customer_email for item in data["items"])