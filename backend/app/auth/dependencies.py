from __future__ import annotations

from typing import Any

import jwt
from fastapi import Depends, HTTPException, Request, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import InvalidTokenError

from ..schemas import AdminIdentityResponse
from .config import AdminAuthConfigurationError, get_cognito_settings
from .jwks import get_signing_key


bearer_scheme = HTTPBearer(auto_error=False)


def _extract_groups(claims: dict[str, Any]) -> list[str]:
    raw_groups = claims.get("cognito:groups", [])
    if isinstance(raw_groups, list):
        return [str(group) for group in raw_groups]
    if isinstance(raw_groups, str) and raw_groups:
        return [raw_groups]
    return []


def _display_name(claims: dict[str, Any]) -> str:
    preferred = claims.get("name") or claims.get("email") or claims.get("username") or "Admin"
    if isinstance(preferred, str) and preferred.strip():
        return preferred.strip()
    return "Admin"


def _validate_access_token_claims(claims: dict[str, Any], settings) -> None:
    token_use = claims.get("token_use")
    if token_use and token_use != "access":
        raise InvalidTokenError("Token is not an access token.")

    audience = claims.get("client_id") or claims.get("aud")
    if audience != settings.user_pool_client_id:
        raise InvalidTokenError("Token was not issued for this application.")


def _decode_access_token(token: str, settings) -> dict[str, Any]:
    header = jwt.get_unverified_header(token)
    kid = header.get("kid")
    if not kid:
        raise InvalidTokenError("Token is missing a key identifier.")

    signing_key = get_signing_key(settings, kid)
    claims = jwt.decode(
        token,
        signing_key,
        algorithms=["RS256"],
        issuer=settings.issuer,
        options={"verify_aud": False},
    )
    _validate_access_token_claims(claims, settings)
    return claims


def require_admin_identity(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> AdminIdentityResponse:
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
        )

    config_error = getattr(request.app.state, "admin_auth_config_error", None)
    if config_error:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=config_error,
        )

    try:
        settings = get_cognito_settings()
        claims = _decode_access_token(credentials.credentials, settings)
    except AdminAuthConfigurationError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    except InvalidTokenError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="The admin session is invalid or expired.",
        ) from exc
    except KeyError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="The admin session is invalid or expired.",
        ) from exc

    groups = _extract_groups(claims)
    if settings.admin_group_name not in groups:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access is required.",
        )

    return AdminIdentityResponse(
        subject=str(claims.get("sub", "")),
        email=claims.get("email"),
        display_name=_display_name(claims),
        groups=groups,
        is_admin=True,
    )