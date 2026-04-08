from __future__ import annotations

import sqlite3

from ...database import (
    create_promotion,
    delete_promotion,
    get_promotion,
    has_promotion_product_links,
    list_promotions,
    update_promotion,
)


def list_manager_promotions(connection: sqlite3.Connection) -> list[dict[str, object]]:
    return list_promotions(connection)


def fetch_promotion(connection: sqlite3.Connection, promotion_id: int) -> dict[str, object] | None:
    return get_promotion(connection, promotion_id)


def create_manager_promotion(connection: sqlite3.Connection, payload: dict[str, object]) -> dict[str, object]:
    return create_promotion(connection, payload)


def update_manager_promotion(connection: sqlite3.Connection, promotion_id: int, payload: dict[str, object]) -> dict[str, object] | None:
    return update_promotion(connection, promotion_id, payload)


def delete_manager_promotion(connection: sqlite3.Connection, promotion_id: int) -> bool:
    return delete_promotion(connection, promotion_id)


def promotion_has_links(connection: sqlite3.Connection, promotion_id: int) -> bool:
    return has_promotion_product_links(connection, promotion_id)
