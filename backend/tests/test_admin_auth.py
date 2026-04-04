from pathlib import Path
import sys

from fastapi.testclient import TestClient
from jwt import InvalidTokenError
import pytest


sys.path.append(str(Path(__file__).resolve().parents[2]))

from backend.app.auth import dependencies as auth_dependencies
from backend.app.main import app


class DummySettings:
    user_pool_client_id = "client-id"
    admin_group_name = "admin"
    issuer = "https://example.com/pool"


def test_admin_me_requires_bearer_token():
    with TestClient(app) as client:
        client.app.state.admin_auth_config_error = None
        response = client.get("/api/admin/me")

    assert response.status_code == 401


def test_decode_access_token_accepts_cognito_access_token_without_aud(monkeypatch):
    monkeypatch.setattr(auth_dependencies.jwt, "get_unverified_header", lambda _token: {"kid": "test-kid"})
    monkeypatch.setattr(auth_dependencies, "get_signing_key", lambda _settings, _kid: "signing-key")
    monkeypatch.setattr(
        auth_dependencies.jwt,
        "decode",
        lambda *_args, **_kwargs: {
            "sub": "admin-123",
            "token_use": "access",
            "client_id": "client-id",
            "cognito:groups": ["admin"],
        },
    )

    claims = auth_dependencies._decode_access_token("valid-token", DummySettings())

    assert claims["client_id"] == "client-id"


def test_decode_access_token_rejects_wrong_client_id(monkeypatch):
    monkeypatch.setattr(auth_dependencies.jwt, "get_unverified_header", lambda _token: {"kid": "test-kid"})
    monkeypatch.setattr(auth_dependencies, "get_signing_key", lambda _settings, _kid: "signing-key")
    monkeypatch.setattr(
        auth_dependencies.jwt,
        "decode",
        lambda *_args, **_kwargs: {
            "sub": "admin-123",
            "token_use": "access",
            "client_id": "wrong-client",
            "cognito:groups": ["admin"],
        },
    )

    with pytest.raises(InvalidTokenError, match="issued for this application"):
        auth_dependencies._decode_access_token("invalid-token", DummySettings())


def test_admin_me_rejects_invalid_token(monkeypatch):
    monkeypatch.setattr(auth_dependencies, "get_cognito_settings", lambda: DummySettings())

    def raise_invalid_token(_token, _settings):
        raise InvalidTokenError("bad token")

    monkeypatch.setattr(auth_dependencies, "_decode_access_token", raise_invalid_token)

    with TestClient(app) as client:
        client.app.state.admin_auth_config_error = None
        response = client.get("/api/admin/me", headers={"Authorization": "Bearer invalid-token"})

    assert response.status_code == 401
    assert response.json()["detail"] == "The admin session is invalid or expired."


def test_admin_me_returns_normalized_admin_identity(monkeypatch):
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

    with TestClient(app) as client:
        client.app.state.admin_auth_config_error = None
        response = client.get("/api/admin/me", headers={"Authorization": "Bearer valid-token"})

    assert response.status_code == 200
    assert response.json() == {
        "subject": "admin-123",
        "email": "admin@example.com",
        "display_name": "Lead Admin",
        "groups": ["admin", "ops"],
        "is_admin": True,
    }


def test_admin_me_forbids_non_admin_users(monkeypatch):
    monkeypatch.setattr(auth_dependencies, "get_cognito_settings", lambda: DummySettings())
    monkeypatch.setattr(
        auth_dependencies,
        "_decode_access_token",
        lambda _token, _settings: {
            "sub": "staff-456",
            "email": "staff@example.com",
            "name": "Store Staff",
            "cognito:groups": ["staff"],
        },
    )

    with TestClient(app) as client:
        client.app.state.admin_auth_config_error = None
        response = client.get("/api/admin/me", headers={"Authorization": "Bearer staff-token"})

    assert response.status_code == 403
    assert response.json()["detail"] == "Admin access is required."


@pytest.mark.parametrize(
    ("method", "path", "payload"),
    [
        ("get", "/api/admin/orders", None),
        ("get", "/api/admin/orders/1", None),
        ("patch", "/api/admin/orders/1/status", {"status": "sold"}),
        ("get", "/api/admin/products", None),
        (
            "post",
            "/api/admin/products",
            {
                "slug": "protected-test-product",
                "name": "Protected Test Product",
                "category": "Cake",
                "collection": "Protected",
                "tagline": "Only admins can reach this.",
                "description": "Guard coverage.",
                "price_cents": 1000,
                "inventory_count": 1,
                "accent_from": "#111111",
                "accent_to": "#222222",
            },
        ),
        ("get", "/api/admin/sales-summary", None),
    ],
)
def test_new_manager_routes_require_authentication(method, path, payload):
    with TestClient(app) as client:
        client.app.state.admin_auth_config_error = None
        request_kwargs = {"json": payload} if payload is not None else {}
        response = getattr(client, method)(path, **request_kwargs)

    assert response.status_code == 401