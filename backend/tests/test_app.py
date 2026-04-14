from io import BytesIO
from pathlib import Path
import sys
from uuid import uuid4

from fastapi.testclient import TestClient
from PIL import Image
import pytest


sys.path.append(str(Path(__file__).resolve().parents[2]))

from backend.app.auth import dependencies as auth_dependencies
from backend.app.main import app
from backend.app.admin.services import manager_product_service
from backend.app import storage as storage_module


def build_png_bytes(size=(1200, 900), color=(214, 128, 150, 255)):
    buffer = BytesIO()
    Image.new("RGBA", size, color).save(buffer, format="PNG")
    return buffer.getvalue()


class DummySettings:
    user_pool_client_id = "client-id"
    admin_group_name = "admin"
    issuer = "https://example.com/pool"


def authorize_admin(monkeypatch):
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


def test_homepage_payload_contains_sections_and_featured_product():
    with TestClient(app) as client:
        response = client.get("/api/homepage")

    assert response.status_code == 200
    data = response.json()
    assert data["brand_name"] == "Amami Chocolate Factory"
    assert data["featured_product"]["slug"] == "rose-cloud-cake"
    assert data["hero"]["image_variants"]["fallback_url"]
    assert len(data["sections"]) == 3
    assert [section["title"] for section in data["sections"]] == [
        "Best Sellers",
        "Celebration Favourites",
        "More Products",
    ]
    assert all(section["title"] != "Afternoon Indulgence" for section in data["sections"])
    assert data["sections"][0]["products"][0]["image_variants"]["fallback_url"]
    assert isinstance(data["has_more"], bool)
    if data["has_more"]:
        assert data["next_page"] == 2
    else:
        assert data["next_page"] is None


def test_products_endpoint_paginates_results():
    with TestClient(app) as client:
        response = client.get("/api/products?page=2&page_size=4")

    assert response.status_code == 200
    data = response.json()
    assert data["section"]["id"] == "section-2"
    assert len(data["section"]["products"]) == 4
    assert data["section"]["products"][0]["image_variants"]["fallback_url"]
    assert data["next_page"] == 3


def test_cart_endpoint_rejects_unavailable_quantities():
    with TestClient(app) as client:
        response = client.post("/api/cart/items", json={"product_id": 10, "quantity": 50})

    assert response.status_code == 409


def test_checkout_creates_pending_order():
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
    assert data["status"] == "pending"
    assert data["customer_name"] == "Mique Santos"
    assert data["order_number"].startswith("AM-")
    assert data["subtotal_cents"] == 9600
    assert len(data["items"]) == 2


def test_admin_orders_endpoint_returns_paginated_manager_data(monkeypatch):
    headers = authorize_admin(monkeypatch)

    with TestClient(app) as client:
        client.app.state.admin_auth_config_error = None
        response = client.get("/api/admin/orders?page=1", headers=headers)

    assert response.status_code == 200
    data = response.json()
    assert data["page_size"] == 20
    assert data["total_items"] >= 1
    assert len(data["items"]) <= 20


def test_admin_order_detail_returns_items(monkeypatch):
    headers = authorize_admin(monkeypatch)

    with TestClient(app) as client:
        client.app.state.admin_auth_config_error = None
        list_response = client.get("/api/admin/orders?page=1", headers=headers)
        order_id = list_response.json()["items"][0]["id"]
        response = client.get(f"/api/admin/orders/{order_id}", headers=headers)

    assert response.status_code == 200
    data = response.json()
    assert data["items"]
    assert data["customer_email"].endswith("@example.com")


def test_admin_can_update_pending_order_to_sold(monkeypatch):
    headers = authorize_admin(monkeypatch)

    with TestClient(app) as client:
        client.app.state.admin_auth_config_error = None
        orders = client.get("/api/admin/orders?page=1", headers=headers).json()["items"]
        pending_order = next(order for order in orders if order["status"] == "pending")
        response = client.patch(
            f"/api/admin/orders/{pending_order['id']}/status",
            headers=headers,
            json={"status": "sold"},
        )

    assert response.status_code == 200
    assert response.json()["status"] == "sold"


def test_admin_rejects_invalid_terminal_order_transition(monkeypatch):
    headers = authorize_admin(monkeypatch)

    with TestClient(app) as client:
        client.app.state.admin_auth_config_error = None
        orders = client.get("/api/admin/orders?page=1", headers=headers).json()["items"]
        sold_order = next(order for order in orders if order["status"] == "sold")
        response = client.patch(
            f"/api/admin/orders/{sold_order['id']}/status",
            headers=headers,
            json={"status": "canceled"},
        )

    assert response.status_code == 400


def test_admin_products_endpoint_returns_paginated_manager_data(monkeypatch):
    headers = authorize_admin(monkeypatch)

    with TestClient(app) as client:
        client.app.state.admin_auth_config_error = None
        response = client.get("/api/admin/products?page=1", headers=headers)

    assert response.status_code == 200
    data = response.json()
    assert data["page_size"] == 20
    assert data["items"]


def test_admin_can_create_and_update_product(monkeypatch):
    headers = authorize_admin(monkeypatch)
    slug = f"manager-product-{uuid4().hex[:8]}"

    with TestClient(app) as client:
        client.app.state.admin_auth_config_error = None
        create_response = client.post(
            "/api/admin/products",
            headers=headers,
            json={
                "slug": slug,
                "name": "Manager Test Product",
                "category": "Cake",
                "collection": "Manager Test",
                "tagline": "Created through admin API",
                "description": "Manager test description",
                "price_cents": 5100,
                "inventory_count": 6,
                "accent_from": "#111111",
                "accent_to": "#222222",
                "promo": {
                    "badge_text": "Launch",
                    "promo_description": "Fresh from the admin suite",
                    "sale_price_cents": 4800,
                    "is_active": True,
                },
            },
        )
        product_id = create_response.json()["id"]
        update_response = client.patch(
            f"/api/admin/products/{product_id}",
            headers=headers,
            json={
                "slug": slug,
                "name": "Manager Test Product Updated",
                "category": "Cake",
                "collection": "Manager Test",
                "tagline": "Updated through admin API",
                "description": "Updated manager test description",
                "price_cents": 5200,
                "inventory_count": 7,
                "accent_from": "#333333",
                "accent_to": "#444444",
                "promo": {
                    "badge_text": "Launch",
                    "promo_description": "Updated promo",
                    "sale_price_cents": 4900,
                    "is_active": True,
                },
            },
        )

    assert create_response.status_code == 201
    assert update_response.status_code == 200
    assert update_response.json()["name"] == "Manager Test Product Updated"


def test_admin_can_upload_product_image(monkeypatch):
    storage_module.get_product_image_storage_settings.cache_clear()
    monkeypatch.delenv("AWS_S3_BUCKET_NAME", raising=False)
    headers = authorize_admin(monkeypatch)
    slug = f"upload-product-{uuid4().hex[:8]}"

    with TestClient(app) as client:
        client.app.state.admin_auth_config_error = None
        create_response = client.post(
            "/api/admin/products",
            headers=headers,
            json={
                "slug": slug,
                "name": "Upload Product",
                "category": "Dessert",
                "collection": "Uploads",
                "tagline": "Ready for images",
                "description": "Upload target",
                "price_cents": 3300,
                "inventory_count": 4,
                "accent_from": "#555555",
                "accent_to": "#666666",
            },
        )
        product_id = create_response.json()["id"]
        upload_response = client.post(
            f"/api/admin/products/{product_id}/images",
            headers=headers,
            files={"file": ("product.png", build_png_bytes(), "image/png")},
            data={"is_primary": "true"},
        )

    assert upload_response.status_code == 201
    payload = upload_response.json()
    assert payload["public_url"].startswith("/uploads/products/original/")
    assert payload["width"] == 1200
    assert payload["height"] == 900
    assert {variant["surface_key"] for variant in payload["variants"]} >= {"homepage-card", "header-thumb", "cart-summary", "manager-table"}
    storage_module.get_product_image_storage_settings.cache_clear()


def test_admin_product_detail_reflects_new_primary_image(monkeypatch):
    headers = authorize_admin(monkeypatch)
    slug = f"primary-product-{uuid4().hex[:8]}"

    with TestClient(app) as client:
        client.app.state.admin_auth_config_error = None
        create_response = client.post(
            "/api/admin/products",
            headers=headers,
            json={
                "slug": slug,
                "name": "Primary Product",
                "category": "Dessert",
                "collection": "Uploads",
                "tagline": "Ready for images",
                "description": "Upload target",
                "price_cents": 3300,
                "inventory_count": 4,
                "accent_from": "#555555",
                "accent_to": "#666666",
            },
        )
        product_id = create_response.json()["id"]
        first_upload = client.post(
            f"/api/admin/products/{product_id}/images",
            headers=headers,
            files={"file": ("product-1.png", build_png_bytes(color=(140, 80, 120, 255)), "image/png")},
            data={"is_primary": "false"},
        )
        second_upload = client.post(
            f"/api/admin/products/{product_id}/images",
            headers=headers,
            files={"file": ("product-2.png", build_png_bytes(color=(90, 140, 160, 255)), "image/png")},
            data={"is_primary": "true"},
        )
        detail_response = client.get(f"/api/admin/products/{product_id}", headers=headers)

    assert first_upload.status_code == 201
    assert second_upload.status_code == 201
    assert detail_response.status_code == 200
    detail = detail_response.json()
    assert detail["primary_image_url"] == second_upload.json()["public_url"]
    assert detail["images"][0]["id"] == second_upload.json()["id"]
    assert detail["images"][0]["is_primary"] is True
    assert detail["images"][0]["variants"]


def test_admin_can_reorder_delete_and_reassign_primary_product_images(monkeypatch):
    headers = authorize_admin(monkeypatch)
    slug = f"image-actions-{uuid4().hex[:8]}"

    with TestClient(app) as client:
        client.app.state.admin_auth_config_error = None
        create_response = client.post(
            "/api/admin/products",
            headers=headers,
            json={
                "slug": slug,
                "name": "Image Actions Product",
                "category": "Dessert",
                "collection": "Uploads",
                "tagline": "Ready for images",
                "description": "Upload target",
                "price_cents": 3300,
                "inventory_count": 4,
                "accent_from": "#555555",
                "accent_to": "#666666",
            },
        )
        product_id = create_response.json()["id"]
        first_image = client.post(
            f"/api/admin/products/{product_id}/images",
            headers=headers,
            files={"file": ("product-1.png", build_png_bytes(color=(200, 60, 120, 255)), "image/png")},
            data={"is_primary": "true"},
        ).json()
        second_image = client.post(
            f"/api/admin/products/{product_id}/images",
            headers=headers,
            files={"file": ("product-2.png", build_png_bytes(color=(80, 120, 200, 255)), "image/png")},
            data={"is_primary": "false"},
        ).json()
        third_image = client.post(
            f"/api/admin/products/{product_id}/images",
            headers=headers,
            files={"file": ("product-3.png", build_png_bytes(color=(120, 200, 80, 255)), "image/png")},
            data={"is_primary": "false"},
        ).json()

        primary_response = client.patch(
            f"/api/admin/products/{product_id}/images/{third_image['id']}",
            headers=headers,
            json={"is_primary": True},
        )
        reorder_response = client.post(
            f"/api/admin/products/{product_id}/images/reorder",
            headers=headers,
            json={"image_ids": [second_image["id"], third_image["id"], first_image["id"]]},
        )
        delete_response = client.delete(
            f"/api/admin/products/{product_id}/images/{third_image['id']}",
            headers=headers,
        )

    assert primary_response.status_code == 200
    assert primary_response.json()["primary_image_url"] == third_image["public_url"]
    assert primary_response.json()["images"][0]["id"] == third_image["id"]

    assert reorder_response.status_code == 200
    reordered_images = reorder_response.json()["images"]
    assert [image["id"] for image in reordered_images] == [third_image["id"], second_image["id"], first_image["id"]]

    assert delete_response.status_code == 200
    remaining_images = delete_response.json()["images"]
    assert [image["id"] for image in remaining_images] == [second_image["id"], first_image["id"]]
    assert remaining_images[0]["is_primary"] is True
    assert delete_response.json()["primary_image_url"] == second_image["public_url"]


def test_admin_delete_product_image_removes_stored_asset(monkeypatch):
    headers = authorize_admin(monkeypatch)
    slug = f"delete-asset-{uuid4().hex[:8]}"
    captured = []

    monkeypatch.setattr(
        manager_product_service,
        "store_product_image_bundle",
        lambda *_args, **_kwargs: {
            "file_name": "test-delete.png",
            "content_type": "image/png",
            "storage_path": "s3://amamis-assets/products/original/test-delete.png",
            "public_url": "https://amamis-assets.s3.amazonaws.com/products/original/test-delete.png",
            "width": 1200,
            "height": 900,
            "variants": [
                {
                    "surface_key": "manager-table",
                    "variant_key": "manager-table",
                    "storage_path": "s3://amamis-assets/products/manager-table/test-delete-manager-table.png",
                    "public_url": "https://amamis-assets.s3.amazonaws.com/products/manager-table/test-delete-manager-table.png",
                    "width": 72,
                    "height": 72,
                    "quality_label": "thumbnail",
                }
            ],
        },
    )
    monkeypatch.setattr(
        manager_product_service,
        "delete_product_image_asset",
        lambda storage_path: captured.append(storage_path),
    )

    with TestClient(app) as client:
        client.app.state.admin_auth_config_error = None
        create_response = client.post(
            "/api/admin/products",
            headers=headers,
            json={
                "slug": slug,
                "name": "Delete Asset Product",
                "category": "Dessert",
                "collection": "Uploads",
                "tagline": "Ready for image deletion",
                "description": "Delete target",
                "price_cents": 3300,
                "inventory_count": 4,
                "accent_from": "#555555",
                "accent_to": "#666666",
            },
        )
        product_id = create_response.json()["id"]
        upload_response = client.post(
            f"/api/admin/products/{product_id}/images",
            headers=headers,
            files={"file": ("product.png", build_png_bytes(), "image/png")},
            data={"is_primary": "true"},
        )
        image_id = upload_response.json()["id"]
        delete_response = client.delete(
            f"/api/admin/products/{product_id}/images/{image_id}",
            headers=headers,
        )

    assert delete_response.status_code == 200
    assert captured == [
        "s3://amamis-assets/products/manager-table/test-delete-manager-table.png",
        "s3://amamis-assets/products/original/test-delete.png",
    ]


def test_store_product_image_uses_s3_when_configured(monkeypatch, tmp_path):
    storage_module.get_product_image_storage_settings.cache_clear()
    monkeypatch.setenv("AWS_S3_BUCKET_NAME", "amami-manager-images")
    monkeypatch.setenv("AWS_S3_REGION", "us-east-1")
    monkeypatch.delenv("AWS_S3_PUBLIC_BASE_URL", raising=False)
    monkeypatch.delenv("AWS_S3_ENDPOINT_URL", raising=False)
    monkeypatch.delenv("AWS_S3_OBJECT_ACL", raising=False)

    captured = {}

    class FakeBucket:
        def put_object(self, **kwargs):
            captured.update(kwargs)

    class FakeS3Resource:
        def Bucket(self, name):
            captured["Bucket"] = name
            return FakeBucket()

    monkeypatch.setattr(storage_module.boto3, "resource", lambda service_name, **kwargs: FakeS3Resource())

    storage_path, public_url = storage_module.store_product_image(
        payload=b"fake-image-bytes",
        file_name="example.png",
        content_type="image/png",
        product_uploads_dir=tmp_path,
    )

    storage_module.get_product_image_storage_settings.cache_clear()

    assert captured["Bucket"] == "amami-manager-images"
    assert captured["Key"] == "products/example.png"
    assert captured["ContentType"] == "image/png"
    assert storage_path == "s3://amami-manager-images/products/example.png"
    assert public_url == "https://amami-manager-images.s3.amazonaws.com/products/example.png"


def test_sales_summary_returns_requested_range(monkeypatch):
    headers = authorize_admin(monkeypatch)

    with TestClient(app) as client:
        client.app.state.admin_auth_config_error = None
        response = client.get(
            "/api/admin/sales-summary?start_date=2026-04-01&end_date=2026-04-04",
            headers=headers,
        )

    assert response.status_code == 200
    data = response.json()
    assert data["start_date"] == "2026-04-01"
    assert data["end_date"] == "2026-04-04"
    assert len(data["points"]) == 4


def test_sales_summary_rejects_inverted_date_ranges(monkeypatch):
    headers = authorize_admin(monkeypatch)

    with TestClient(app) as client:
        client.app.state.admin_auth_config_error = None
        response = client.get(
            "/api/admin/sales-summary?start_date=2026-04-05&end_date=2026-04-04",
            headers=headers,
        )

    assert response.status_code == 400