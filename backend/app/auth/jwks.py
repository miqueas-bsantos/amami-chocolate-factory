from __future__ import annotations

import json
import time
from urllib.request import urlopen

from jwt.algorithms import RSAAlgorithm

from .config import CognitoSettings


_JWKS_TTL_SECONDS = 300
_JWKS_CACHE: dict[str, tuple[float, dict[str, dict[str, object]]]] = {}


def _fetch_jwks(settings: CognitoSettings) -> dict[str, dict[str, object]]:
    with urlopen(settings.jwks_url, timeout=5) as response:
        payload = json.loads(response.read().decode("utf-8"))

    keys = payload.get("keys", [])
    return {
        item["kid"]: item
        for item in keys
        if isinstance(item, dict) and item.get("kid")
    }


def _get_cached_jwks(settings: CognitoSettings) -> dict[str, dict[str, object]]:
    cached = _JWKS_CACHE.get(settings.jwks_url)
    now = time.time()
    if cached and now - cached[0] < _JWKS_TTL_SECONDS:
        return cached[1]

    keys = _fetch_jwks(settings)
    _JWKS_CACHE[settings.jwks_url] = (now, keys)
    return keys


def get_signing_key(settings: CognitoSettings, kid: str):
    keys = _get_cached_jwks(settings)
    jwk = keys.get(kid)

    if jwk is None:
        keys = _fetch_jwks(settings)
        _JWKS_CACHE[settings.jwks_url] = (time.time(), keys)
        jwk = keys.get(kid)

    if jwk is None:
        raise KeyError(f"Unable to find a matching JWKS signing key for kid '{kid}'.")

    return RSAAlgorithm.from_jwk(json.dumps(jwk))