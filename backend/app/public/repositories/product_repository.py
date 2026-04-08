from __future__ import annotations

import sqlite3

from ...database import list_best_seller_products as db_list_best_seller_products


def _product_image_variants(connection: sqlite3.Connection, image_id: int) -> list[sqlite3.Row]:
    return connection.execute(
        """
        SELECT surface_key, variant_key, storage_path, public_url, width, height, quality_label
        FROM product_image_variants
        WHERE image_id = ?
        ORDER BY surface_key ASC, id ASC
        """,
        (image_id,),
    ).fetchall()


def get_product_image_variant_map(connection: sqlite3.Connection, product_id: int, fallback_url: str | None) -> dict[str, object] | None:
    primary_image = connection.execute(
        """
        SELECT id, storage_path, public_url, width, height
        FROM product_images
        WHERE product_id = ?
        ORDER BY is_primary DESC, sort_order ASC, id ASC
        LIMIT 1
        """,
        (product_id,),
    ).fetchone()
    if primary_image is None and not fallback_url:
        return None

    surfaces = {}
    if primary_image is not None:
        for row in _product_image_variants(connection, primary_image["id"]):
            surfaces[row["surface_key"]] = {
                "surface_key": row["surface_key"],
                "variant_key": row["variant_key"],
                "storage_path": row["storage_path"],
                "public_url": row["public_url"],
                "width": row["width"],
                "height": row["height"],
                "quality_label": row["quality_label"],
            }

    return {
        "original": {
            "surface_key": "original",
            "variant_key": "original",
            "storage_path": primary_image["storage_path"] if primary_image is not None else None,
            "public_url": primary_image["public_url"] if primary_image is not None else fallback_url,
            "width": primary_image["width"] if primary_image is not None else None,
            "height": primary_image["height"] if primary_image is not None else None,
            "quality_label": "original",
        } if primary_image is not None or fallback_url else None,
        "surfaces": surfaces,
        "fallback_url": fallback_url or (primary_image["public_url"] if primary_image is not None else None),
    }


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


def list_best_selling_products(connection: sqlite3.Connection, limit: int = 8) -> list[sqlite3.Row]:
    return db_list_best_seller_products(connection, limit=limit)


def list_featured_products(connection: sqlite3.Connection, limit: int = 8) -> list[sqlite3.Row]:
    return connection.execute(
        """
        SELECT *
        FROM products
        WHERE is_featured = 1
        ORDER BY is_hero DESC, id ASC
        LIMIT ?
        """,
        (limit,),
    ).fetchall()


def list_products_excluding_ids(connection: sqlite3.Connection, excluded_ids: set[int], limit: int = 12) -> list[sqlite3.Row]:
    if not excluded_ids:
        return connection.execute(
            """
            SELECT *
            FROM products
            ORDER BY is_hero DESC, is_featured DESC, id ASC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()

    placeholders = ",".join("?" for _ in excluded_ids)
    args = [*sorted(excluded_ids), limit]
    return connection.execute(
        f"""
        SELECT *
        FROM products
        WHERE id NOT IN ({placeholders})
        ORDER BY is_hero DESC, is_featured DESC, id ASC
        LIMIT ?
        """,
        args,
    ).fetchall()


def get_product_by_slug(connection: sqlite3.Connection, product_slug: str) -> sqlite3.Row | None:
    return connection.execute("SELECT * FROM products WHERE slug = ? LIMIT 1", (product_slug,)).fetchone()


def get_product_by_id(connection: sqlite3.Connection, product_id: int) -> sqlite3.Row | None:
    return connection.execute("SELECT * FROM products WHERE id = ? LIMIT 1", (product_id,)).fetchone()
