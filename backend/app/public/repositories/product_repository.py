from __future__ import annotations

import sqlite3


def get_hero_product(connection: sqlite3.Connection) -> sqlite3.Row | None:
    return connection.execute("SELECT * FROM products WHERE is_hero = 1 LIMIT 1").fetchone()


def get_featured_product(connection: sqlite3.Connection) -> sqlite3.Row | None:
    return connection.execute("SELECT * FROM products WHERE is_featured = 1 LIMIT 1").fetchone()


def list_active_promotions(connection: sqlite3.Connection) -> list[sqlite3.Row]:
    return connection.execute("SELECT * FROM promotions WHERE is_active = 1 ORDER BY id ASC").fetchall()


def list_paginated_products(connection: sqlite3.Connection, page: int, page_size: int) -> tuple[list[sqlite3.Row], bool, int | None]:
    offset = (page - 1) * page_size
    products = connection.execute(
        """
        SELECT * FROM products
        ORDER BY is_featured DESC, is_hero DESC, id ASC
        LIMIT ? OFFSET ?
        """,
        (page_size, offset),
    ).fetchall()
    total = connection.execute("SELECT COUNT(*) AS total FROM products").fetchone()["total"]
    has_more = total > page * page_size
    next_page = page + 1 if has_more else None
    return products, has_more, next_page


def get_product_by_slug(connection: sqlite3.Connection, product_slug: str) -> sqlite3.Row | None:
    return connection.execute("SELECT * FROM products WHERE slug = ? LIMIT 1", (product_slug,)).fetchone()


def get_product_by_id(connection: sqlite3.Connection, product_id: int) -> sqlite3.Row | None:
    return connection.execute("SELECT * FROM products WHERE id = ? LIMIT 1", (product_id,)).fetchone()
