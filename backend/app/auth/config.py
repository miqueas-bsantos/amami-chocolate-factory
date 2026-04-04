from __future__ import annotations

import os
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv


load_dotenv(Path(__file__).resolve().parents[2] / ".env")


class AdminAuthConfigurationError(RuntimeError):
    pass


@dataclass(frozen=True)
class CognitoSettings:
    region: str
    user_pool_id: str
    user_pool_client_id: str
    admin_group_name: str

    @property
    def issuer(self) -> str:
        return f"https://cognito-idp.{self.region}.amazonaws.com/{self.user_pool_id}"

    @property
    def jwks_url(self) -> str:
        return f"{self.issuer}/.well-known/jwks.json"


def _missing_setting_names() -> list[str]:
    required = {
        "COGNITO_REGION": os.getenv("COGNITO_REGION", "").strip(),
        "COGNITO_USER_POOL_ID": os.getenv("COGNITO_USER_POOL_ID", "").strip(),
        "COGNITO_USER_POOL_CLIENT_ID": os.getenv("COGNITO_USER_POOL_CLIENT_ID", "").strip(),
    }
    return [name for name, value in required.items() if not value]


def load_cognito_settings() -> CognitoSettings:
    missing = _missing_setting_names()
    if missing:
        joined = ", ".join(missing)
        raise AdminAuthConfigurationError(
            f"Admin authentication is unavailable because required server configuration is missing: {joined}."
        )

    return CognitoSettings(
        region=os.environ["COGNITO_REGION"].strip(),
        user_pool_id=os.environ["COGNITO_USER_POOL_ID"].strip(),
        user_pool_client_id=os.environ["COGNITO_USER_POOL_CLIENT_ID"].strip(),
        admin_group_name=os.getenv("ADMIN_GROUP_NAME", "admin").strip() or "admin",
    )


@lru_cache(maxsize=1)
def get_cognito_settings() -> CognitoSettings:
    return load_cognito_settings()


def validate_cognito_settings() -> CognitoSettings:
    get_cognito_settings.cache_clear()
    return get_cognito_settings()