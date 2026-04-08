from __future__ import annotations

import math
import sqlite3
from datetime import date, timedelta
from pathlib import Path


DATABASE_PATH = Path(__file__).resolve().parents[1] / "amami.db"
MANAGER_PAGE_SIZE = 20
TRANSPARENT_IMAGE_DATA_URL = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=="
ALLOWED_ORDER_STATUSES = {"pending", "sold", "canceled"}


def _table_columns(connection: sqlite3.Connection, table_name: str) -> set[str]:
    rows = connection.execute(f"PRAGMA table_info({table_name})").fetchall()
    return {row[1] for row in rows}


def _ensure_column(connection: sqlite3.Connection, table_name: str, definition: str) -> None:
    column_name = definition.split()[0]
    if column_name in _table_columns(connection, table_name):
        return
    connection.execute(f"ALTER TABLE {table_name} ADD COLUMN {definition}")


def _pagination_payload(total_items: int, page: int, page_size: int = MANAGER_PAGE_SIZE) -> dict[str, int | bool]:
    total_pages = max(1, math.ceil(total_items / page_size)) if total_items else 1
    return {
        "page": page,
        "page_size": page_size,
        "total_items": total_items,
        "total_pages": total_pages,
        "has_previous_page": page > 1,
        "has_next_page": page < total_pages,
    }


def _promo_from_row(row: sqlite3.Row) -> dict[str, object] | None:
    if not row["promo_is_active"] and not row["promo_badge_text"] and not row["promo_description"] and row["promo_sale_price_cents"] is None:
        return None

    return {
        "badge_text": row["promo_badge_text"],
        "promo_description": row["promo_description"],
        "sale_price_cents": row["promo_sale_price_cents"],
        "is_active": bool(row["promo_is_active"]),
        "starts_at": row["promo_starts_at"],
        "ends_at": row["promo_ends_at"],
    }


def _product_image_variants(connection: sqlite3.Connection, image_id: int) -> list[dict[str, object]]:
    rows = connection.execute(
        """
        SELECT id, image_id, surface_key, variant_key, storage_path, public_url, width, height, quality_label, created_at
        FROM product_image_variants
        WHERE image_id = ?
        ORDER BY surface_key ASC, id ASC
        """,
        (image_id,),
    ).fetchall()
    return [
        {
            "id": row["id"],
            "image_id": row["image_id"],
            "surface_key": row["surface_key"],
            "variant_key": row["variant_key"],
            "storage_path": row["storage_path"],
            "public_url": row["public_url"],
            "width": row["width"],
            "height": row["height"],
            "quality_label": row["quality_label"],
            "created_at": row["created_at"],
        }
        for row in rows
    ]


def _product_images(connection: sqlite3.Connection, product_id: int) -> list[dict[str, object]]:
    rows = connection.execute(
        """
        SELECT id, product_id, file_name, content_type, storage_path, public_url, width, height, sort_order, is_primary, created_at
        FROM product_images
        WHERE product_id = ?
        ORDER BY is_primary DESC, sort_order ASC, id ASC
        """,
        (product_id,),
    ).fetchall()
    return [
        {
            "id": row["id"],
            "product_id": row["product_id"],
            "file_name": row["file_name"],
            "content_type": row["content_type"],
            "storage_path": row["storage_path"],
            "public_url": row["public_url"],
            "width": row["width"],
            "height": row["height"],
            "sort_order": row["sort_order"],
            "is_primary": bool(row["is_primary"]),
            "created_at": row["created_at"],
            "variants": _product_image_variants(connection, row["id"]),
        }
        for row in rows
    ]


def _refresh_product_primary_image(connection: sqlite3.Connection, product_id: int) -> None:
    primary_image = connection.execute(
        """
        SELECT public_url
        FROM product_images
        WHERE product_id = ?
        ORDER BY is_primary DESC, sort_order ASC, id ASC
        LIMIT 1
        """,
        (product_id,),
    ).fetchone()
    image_url = primary_image["public_url"] if primary_image is not None else TRANSPARENT_IMAGE_DATA_URL
    connection.execute(
        "UPDATE products SET image_url = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        (image_url, product_id),
    )


def _product_image_variant_map(connection: sqlite3.Connection, product_id: int, fallback_url: str | None) -> dict[str, object] | None:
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
        for variant in _product_image_variants(connection, primary_image["id"]):
            surfaces[variant["surface_key"]] = {
                "surface_key": variant["surface_key"],
                "variant_key": variant["variant_key"],
                "storage_path": variant["storage_path"],
                "public_url": variant["public_url"],
                "width": variant["width"],
                "height": variant["height"],
                "quality_label": variant["quality_label"],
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


def _product_summary_from_row(connection: sqlite3.Connection, row: sqlite3.Row) -> dict[str, object]:
    return {
        "id": row["id"],
        "slug": row["slug"],
        "name": row["name"],
        "category": row["category"],
        "collection": row["collection"],
        "tagline": row["tagline"],
        "description": row["description"],
        "price_cents": row["price_cents"],
        "inventory_count": row["inventory_count"],
        "is_featured": bool(row["is_featured"]),
        "is_hero": bool(row["is_hero"]),
        "accent_from": row["accent_from"],
        "accent_to": row["accent_to"],
        "primary_image_url": row["primary_image_url"] or row["image_url"],
        "image_variants": _product_image_variant_map(connection, row["id"], row["primary_image_url"] or row["image_url"]),
        "promo": _promo_from_row(row),
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }


def _order_summary_from_row(row: sqlite3.Row) -> dict[str, object]:
    return {
        "id": row["id"],
        "order_number": row["order_number"],
        "created_at": row["created_at"],
        "status": row["status"],
        "subtotal_cents": row["subtotal_cents"],
        "cart_item_count": row["cart_item_count"],
        "client_notes": row["delivery_notes"],
    }


def create_db_and_tables() -> None:
    with sqlite3.connect(DATABASE_PATH) as connection:
        connection.row_factory = sqlite3.Row
        connection.executescript(
            """
            CREATE TABLE IF NOT EXISTS products (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                slug TEXT NOT NULL UNIQUE,
                name TEXT NOT NULL,
                category TEXT NOT NULL,
                collection TEXT NOT NULL,
                tagline TEXT NOT NULL,
                description TEXT NOT NULL,
                price_cents INTEGER NOT NULL,
                image_url TEXT NOT NULL,
                accent_from TEXT NOT NULL,
                accent_to TEXT NOT NULL,
                inventory_count INTEGER NOT NULL DEFAULT 10,
                is_featured INTEGER NOT NULL DEFAULT 0,
                is_hero INTEGER NOT NULL DEFAULT 0,
                promo_badge_text TEXT,
                promo_description TEXT,
                promo_sale_price_cents INTEGER,
                promo_is_active INTEGER NOT NULL DEFAULT 0,
                promo_starts_at TEXT,
                promo_ends_at TEXT,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS promotions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                eyebrow TEXT NOT NULL,
                description TEXT NOT NULL,
                cta_label TEXT NOT NULL,
                target_slug TEXT NOT NULL,
                accent_from TEXT NOT NULL,
                accent_to TEXT NOT NULL,
                is_active INTEGER NOT NULL DEFAULT 1
            );

            CREATE TABLE IF NOT EXISTS promotion_products (
                promotion_id INTEGER NOT NULL,
                product_id INTEGER NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (promotion_id, product_id),
                FOREIGN KEY (promotion_id) REFERENCES promotions(id),
                FOREIGN KEY (product_id) REFERENCES products(id)
            );

            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_number TEXT NOT NULL UNIQUE,
                customer_name TEXT NOT NULL,
                customer_email TEXT NOT NULL,
                customer_phone TEXT,
                delivery_notes TEXT,
                subtotal_cents INTEGER NOT NULL,
                status TEXT NOT NULL DEFAULT 'pending',
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS order_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_id INTEGER NOT NULL,
                product_id INTEGER NOT NULL,
                product_name TEXT NOT NULL,
                quantity INTEGER NOT NULL,
                unit_price_cents INTEGER NOT NULL,
                line_total_cents INTEGER NOT NULL,
                FOREIGN KEY (order_id) REFERENCES orders(id)
            );

            CREATE TABLE IF NOT EXISTS product_images (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                product_id INTEGER NOT NULL,
                file_name TEXT NOT NULL,
                content_type TEXT NOT NULL,
                storage_path TEXT NOT NULL,
                public_url TEXT NOT NULL,
                width INTEGER,
                height INTEGER,
                sort_order INTEGER NOT NULL DEFAULT 1,
                is_primary INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (product_id) REFERENCES products(id)
            );

            CREATE TABLE IF NOT EXISTS product_image_variants (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                image_id INTEGER NOT NULL,
                surface_key TEXT NOT NULL,
                variant_key TEXT NOT NULL,
                storage_path TEXT NOT NULL,
                public_url TEXT NOT NULL,
                width INTEGER NOT NULL,
                height INTEGER NOT NULL,
                quality_label TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (image_id) REFERENCES product_images(id)
            );

            CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON product_images(product_id);
            CREATE INDEX IF NOT EXISTS idx_product_image_variants_image_id ON product_image_variants(image_id);
            CREATE INDEX IF NOT EXISTS idx_promotion_products_promotion_id ON promotion_products(promotion_id);
            CREATE INDEX IF NOT EXISTS idx_promotion_products_product_id ON promotion_products(product_id);
            CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);
            """
        )

        _ensure_column(connection, "products", "promo_badge_text TEXT")
        _ensure_column(connection, "products", "promo_description TEXT")
        _ensure_column(connection, "products", "promo_sale_price_cents INTEGER")
        _ensure_column(connection, "products", "promo_is_active INTEGER NOT NULL DEFAULT 0")
        _ensure_column(connection, "products", "promo_starts_at TEXT")
        _ensure_column(connection, "products", "promo_ends_at TEXT")
        _ensure_column(connection, "products", "created_at TEXT")
        _ensure_column(connection, "products", "updated_at TEXT")
        _ensure_column(connection, "product_images", "width INTEGER")
        _ensure_column(connection, "product_images", "height INTEGER")

        connection.execute(
            "UPDATE products SET created_at = COALESCE(created_at, CURRENT_TIMESTAMP), updated_at = COALESCE(updated_at, CURRENT_TIMESTAMP)"
        )

        connection.execute(
            """
            UPDATE orders
            SET status = CASE
                WHEN LOWER(status) IN ('confirmed', 'pendent') THEN 'pending'
                WHEN LOWER(status) IN ('cancelled', 'cancel') THEN 'canceled'
                WHEN LOWER(status) = 'sold' THEN 'sold'
                WHEN LOWER(status) = 'pending' THEN 'pending'
                WHEN LOWER(status) = 'canceled' THEN 'canceled'
                ELSE 'pending'
            END
            """
        )
        connection.commit()


def _promotion_from_row(row: sqlite3.Row) -> dict[str, object]:
    return {
        "id": row["id"],
        "title": row["title"],
        "eyebrow": row["eyebrow"],
        "description": row["description"],
        "cta_label": row["cta_label"],
        "target_slug": row["target_slug"],
        "accent_from": row["accent_from"],
        "accent_to": row["accent_to"],
        "is_active": bool(row["is_active"]),
    }


def list_promotions(connection: sqlite3.Connection) -> list[dict[str, object]]:
    rows = connection.execute(
        """
        SELECT id, title, eyebrow, description, cta_label, target_slug, accent_from, accent_to, is_active
        FROM promotions
        ORDER BY id DESC
        """
    ).fetchall()
    return [_promotion_from_row(row) for row in rows]


def get_promotion(connection: sqlite3.Connection, promotion_id: int) -> dict[str, object] | None:
    row = connection.execute(
        """
        SELECT id, title, eyebrow, description, cta_label, target_slug, accent_from, accent_to, is_active
        FROM promotions
        WHERE id = ?
        LIMIT 1
        """,
        (promotion_id,),
    ).fetchone()
    if row is None:
        return None
    return _promotion_from_row(row)


def create_promotion(connection: sqlite3.Connection, payload: dict[str, object]) -> dict[str, object]:
    with connection:
        cursor = connection.execute(
            """
            INSERT INTO promotions (title, eyebrow, description, cta_label, target_slug, accent_from, accent_to, is_active)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                payload["title"],
                payload["eyebrow"],
                payload["description"],
                payload["cta_label"],
                payload["target_slug"],
                payload["accent_from"],
                payload["accent_to"],
                int(bool(payload.get("is_active", True))),
            ),
        )
    return get_promotion(connection, cursor.lastrowid)


def update_promotion(connection: sqlite3.Connection, promotion_id: int, payload: dict[str, object]) -> dict[str, object] | None:
    if get_promotion(connection, promotion_id) is None:
        return None
    with connection:
        connection.execute(
            """
            UPDATE promotions
            SET title = ?,
                eyebrow = ?,
                description = ?,
                cta_label = ?,
                target_slug = ?,
                accent_from = ?,
                accent_to = ?,
                is_active = ?
            WHERE id = ?
            """,
            (
                payload["title"],
                payload["eyebrow"],
                payload["description"],
                payload["cta_label"],
                payload["target_slug"],
                payload["accent_from"],
                payload["accent_to"],
                int(bool(payload.get("is_active", True))),
                promotion_id,
            ),
        )
    return get_promotion(connection, promotion_id)


def has_promotion_product_links(connection: sqlite3.Connection, promotion_id: int) -> bool:
    row = connection.execute(
        "SELECT COUNT(*) AS total FROM promotion_products WHERE promotion_id = ?",
        (promotion_id,),
    ).fetchone()
    return bool(row and row["total"] > 0)


def delete_promotion(connection: sqlite3.Connection, promotion_id: int) -> bool:
    with connection:
        result = connection.execute("DELETE FROM promotions WHERE id = ?", (promotion_id,))
    return result.rowcount > 0


def set_single_hero_product(connection: sqlite3.Connection, product_id: int) -> dict[str, int | bool | None] | None:
    product_row = connection.execute("SELECT id FROM products WHERE id = ? LIMIT 1", (product_id,)).fetchone()
    if product_row is None:
        return None
    replaced = connection.execute("SELECT id FROM products WHERE is_hero = 1 LIMIT 1").fetchone()
    with connection:
        connection.execute("UPDATE products SET is_hero = 0 WHERE is_hero = 1")
        connection.execute("UPDATE products SET is_hero = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?", (product_id,))
    return {
        "product_id": product_id,
        "is_hero": True,
        "replaced_product_id": replaced["id"] if replaced is not None and replaced["id"] != product_id else None,
    }


def list_best_seller_products(connection: sqlite3.Connection, limit: int = 12) -> list[sqlite3.Row]:
    return connection.execute(
        """
        SELECT
            p.*,
            COALESCE(SUM(oi.quantity), 0) AS purchase_count
        FROM products AS p
        LEFT JOIN order_items AS oi ON oi.product_id = p.id
        GROUP BY p.id
        ORDER BY purchase_count DESC, p.id ASC
        LIMIT ?
        """,
        (limit,),
    ).fetchall()


def get_manager_products(connection: sqlite3.Connection, page: int, page_size: int = MANAGER_PAGE_SIZE) -> dict[str, object]:
    offset = (page - 1) * page_size
    rows = connection.execute(
        """
        SELECT
            p.*,
            (
                SELECT public_url
                FROM product_images AS pi
                WHERE pi.product_id = p.id
                ORDER BY pi.is_primary DESC, pi.sort_order ASC, pi.id ASC
                LIMIT 1
            ) AS primary_image_url
        FROM products AS p
        ORDER BY datetime(p.updated_at) DESC, p.id DESC
        LIMIT ? OFFSET ?
        """,
        (page_size, offset),
    ).fetchall()
    total_items = connection.execute("SELECT COUNT(*) AS total FROM products").fetchone()["total"]
    return {
        "items": [_product_summary_from_row(connection, row) for row in rows],
        **_pagination_payload(total_items, page, page_size),
    }


def get_manager_product_detail(connection: sqlite3.Connection, product_id: int) -> dict[str, object] | None:
    row = connection.execute(
        """
        SELECT
            p.*,
            (
                SELECT public_url
                FROM product_images AS pi
                WHERE pi.product_id = p.id
                ORDER BY pi.is_primary DESC, pi.sort_order ASC, pi.id ASC
                LIMIT 1
            ) AS primary_image_url
        FROM products AS p
        WHERE p.id = ?
        LIMIT 1
        """,
        (product_id,),
    ).fetchone()
    if row is None:
        return None
    payload = _product_summary_from_row(connection, row)
    payload["images"] = _product_images(connection, product_id)
    return payload


def create_manager_product(connection: sqlite3.Connection, payload: dict[str, object]) -> dict[str, object]:
    promo = payload.get("promo") or {}
    with connection:
        cursor = connection.execute(
            """
            INSERT INTO products (
                slug, name, category, collection, tagline, description, price_cents,
                image_url, accent_from, accent_to, inventory_count,
                promo_badge_text, promo_description, promo_sale_price_cents,
                promo_is_active, promo_starts_at, promo_ends_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                payload["slug"],
                payload["name"],
                payload["category"],
                payload["collection"],
                payload["tagline"],
                payload["description"],
                payload["price_cents"],
                TRANSPARENT_IMAGE_DATA_URL,
                payload["accent_from"],
                payload["accent_to"],
                payload["inventory_count"],
                promo.get("badge_text"),
                promo.get("promo_description"),
                promo.get("sale_price_cents"),
                int(bool(promo.get("is_active", False))),
                promo.get("starts_at"),
                promo.get("ends_at"),
            ),
        )
    return get_manager_product_detail(connection, cursor.lastrowid)


def update_manager_product(connection: sqlite3.Connection, product_id: int, payload: dict[str, object]) -> dict[str, object] | None:
    existing = get_manager_product_detail(connection, product_id)
    if existing is None:
        return None

    promo = payload.get("promo") or {}
    with connection:
        connection.execute(
            """
            UPDATE products
            SET slug = ?,
                name = ?,
                category = ?,
                collection = ?,
                tagline = ?,
                description = ?,
                price_cents = ?,
                accent_from = ?,
                accent_to = ?,
                inventory_count = ?,
                promo_badge_text = ?,
                promo_description = ?,
                promo_sale_price_cents = ?,
                promo_is_active = ?,
                promo_starts_at = ?,
                promo_ends_at = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
            """,
            (
                payload["slug"],
                payload["name"],
                payload["category"],
                payload["collection"],
                payload["tagline"],
                payload["description"],
                payload["price_cents"],
                payload["accent_from"],
                payload["accent_to"],
                payload["inventory_count"],
                promo.get("badge_text"),
                promo.get("promo_description"),
                promo.get("sale_price_cents"),
                int(bool(promo.get("is_active", False))),
                promo.get("starts_at"),
                promo.get("ends_at"),
                product_id,
            ),
        )
    return get_manager_product_detail(connection, product_id)


def add_product_image(
    connection: sqlite3.Connection,
    product_id: int,
    file_name: str,
    content_type: str,
    storage_path: str,
    public_url: str,
    width: int | None,
    height: int | None,
    is_primary: bool,
    variants: list[dict[str, object]] | None = None,
) -> dict[str, object] | None:
    product = connection.execute("SELECT id FROM products WHERE id = ? LIMIT 1", (product_id,)).fetchone()
    if product is None:
        return None

    existing_count = connection.execute(
        "SELECT COUNT(*) AS total FROM product_images WHERE product_id = ?",
        (product_id,),
    ).fetchone()["total"]
    should_be_primary = is_primary or existing_count == 0
    sort_order = existing_count + 1

    with connection:
        if should_be_primary:
            connection.execute("UPDATE product_images SET is_primary = 0 WHERE product_id = ?", (product_id,))
        cursor = connection.execute(
            """
            INSERT INTO product_images (
                product_id, file_name, content_type, storage_path, public_url, width, height, sort_order, is_primary
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (product_id, file_name, content_type, storage_path, public_url, width, height, sort_order, int(should_be_primary)),
        )
        for variant in variants or []:
            connection.execute(
                """
                INSERT INTO product_image_variants (
                    image_id, surface_key, variant_key, storage_path, public_url, width, height, quality_label
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    cursor.lastrowid,
                    variant["surface_key"],
                    variant["variant_key"],
                    variant["storage_path"],
                    variant["public_url"],
                    variant["width"],
                    variant["height"],
                    variant["quality_label"],
                ),
            )
        if should_be_primary:
            connection.execute(
                "UPDATE products SET image_url = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
                (public_url, product_id),
            )

    image_row = connection.execute(
        "SELECT * FROM product_images WHERE id = ? LIMIT 1",
        (cursor.lastrowid,),
    ).fetchone()
    return {
        "id": image_row["id"],
        "product_id": image_row["product_id"],
        "file_name": image_row["file_name"],
        "content_type": image_row["content_type"],
        "storage_path": image_row["storage_path"],
        "public_url": image_row["public_url"],
        "width": image_row["width"],
        "height": image_row["height"],
        "sort_order": image_row["sort_order"],
        "is_primary": bool(image_row["is_primary"]),
        "created_at": image_row["created_at"],
        "variants": _product_image_variants(connection, image_row["id"]),
    }


def update_product_image_primary(
    connection: sqlite3.Connection,
    product_id: int,
    image_id: int,
    is_primary: bool,
) -> dict[str, object] | None:
    image_row = connection.execute(
        "SELECT id, product_id FROM product_images WHERE id = ? AND product_id = ? LIMIT 1",
        (image_id, product_id),
    ).fetchone()
    if image_row is None:
        return None

    with connection:
        if is_primary:
            connection.execute("UPDATE product_images SET is_primary = 0 WHERE product_id = ?", (product_id,))
            connection.execute("UPDATE product_images SET is_primary = 1 WHERE id = ?", (image_id,))
        else:
            remaining_primary = connection.execute(
                "SELECT id FROM product_images WHERE product_id = ? AND id != ? ORDER BY sort_order ASC, id ASC LIMIT 1",
                (product_id, image_id),
            ).fetchone()
            if remaining_primary is None:
                connection.execute("UPDATE product_images SET is_primary = 1 WHERE id = ?", (image_id,))
            else:
                connection.execute("UPDATE product_images SET is_primary = 0 WHERE id = ?", (image_id,))
                connection.execute("UPDATE product_images SET is_primary = 1 WHERE id = ?", (remaining_primary["id"],))
        _refresh_product_primary_image(connection, product_id)

    return get_manager_product_detail(connection, product_id)


def reorder_product_images(connection: sqlite3.Connection, product_id: int, image_ids: list[int]) -> dict[str, object] | None:
    rows = connection.execute(
        "SELECT id FROM product_images WHERE product_id = ? ORDER BY id ASC",
        (product_id,),
    ).fetchall()
    existing_ids = [row["id"] for row in rows]
    if not existing_ids:
        return None
    if sorted(existing_ids) != sorted(image_ids):
        raise ValueError("The image order does not match the product's current images.")

    with connection:
        for index, image_id in enumerate(image_ids, start=1):
            connection.execute(
                "UPDATE product_images SET sort_order = ? WHERE id = ? AND product_id = ?",
                (index, image_id, product_id),
            )
        _refresh_product_primary_image(connection, product_id)

    return get_manager_product_detail(connection, product_id)


def delete_product_image(connection: sqlite3.Connection, product_id: int, image_id: int) -> dict[str, object] | None:
    image_row = connection.execute(
        "SELECT id, is_primary FROM product_images WHERE id = ? AND product_id = ? LIMIT 1",
        (image_id, product_id),
    ).fetchone()
    if image_row is None:
        return None

    with connection:
        connection.execute("DELETE FROM product_image_variants WHERE image_id = ?", (image_id,))
        connection.execute("DELETE FROM product_images WHERE id = ? AND product_id = ?", (image_id, product_id))
        remaining_rows = connection.execute(
            "SELECT id FROM product_images WHERE product_id = ? ORDER BY sort_order ASC, id ASC",
            (product_id,),
        ).fetchall()
        for index, row in enumerate(remaining_rows, start=1):
            connection.execute("UPDATE product_images SET sort_order = ? WHERE id = ?", (index, row["id"]))
        if remaining_rows and image_row["is_primary"]:
            connection.execute("UPDATE product_images SET is_primary = 0 WHERE product_id = ?", (product_id,))
            connection.execute("UPDATE product_images SET is_primary = 1 WHERE id = ?", (remaining_rows[0]["id"],))
        _refresh_product_primary_image(connection, product_id)

    return get_manager_product_detail(connection, product_id)


def get_manager_orders(connection: sqlite3.Connection, page: int, page_size: int = MANAGER_PAGE_SIZE) -> dict[str, object]:
    offset = (page - 1) * page_size
    rows = connection.execute(
        """
        SELECT
            o.*,
            COALESCE(SUM(oi.quantity), 0) AS cart_item_count
        FROM orders AS o
        LEFT JOIN order_items AS oi ON oi.order_id = o.id
        GROUP BY o.id
        ORDER BY datetime(o.created_at) DESC, o.id DESC
        LIMIT ? OFFSET ?
        """,
        (page_size, offset),
    ).fetchall()
    total_items = connection.execute("SELECT COUNT(*) AS total FROM orders").fetchone()["total"]
    return {
        "items": [_order_summary_from_row(row) for row in rows],
        **_pagination_payload(total_items, page, page_size),
    }


def get_manager_order_detail(connection: sqlite3.Connection, order_id: int) -> dict[str, object] | None:
    order_row = connection.execute(
        """
        SELECT
            o.*,
            COALESCE(SUM(oi.quantity), 0) AS cart_item_count
        FROM orders AS o
        LEFT JOIN order_items AS oi ON oi.order_id = o.id
        WHERE o.id = ?
        GROUP BY o.id
        LIMIT 1
        """,
        (order_id,),
    ).fetchone()
    if order_row is None:
        return None

    items = connection.execute(
        """
        SELECT id, order_id, product_id, product_name, quantity, unit_price_cents, line_total_cents
        FROM order_items
        WHERE order_id = ?
        ORDER BY id ASC
        """,
        (order_id,),
    ).fetchall()
    payload = _order_summary_from_row(order_row)
    payload.update(
        {
            "customer_name": order_row["customer_name"],
            "customer_email": order_row["customer_email"],
            "customer_phone": order_row["customer_phone"],
            "items": [
                {
                    "id": row["id"],
                    "order_id": row["order_id"],
                    "product_id": row["product_id"],
                    "product_name": row["product_name"],
                    "quantity": row["quantity"],
                    "unit_price_cents": row["unit_price_cents"],
                    "line_total_cents": row["line_total_cents"],
                }
                for row in items
            ],
        }
    )
    return payload


def update_manager_order_status(connection: sqlite3.Connection, order_id: int, status: str) -> dict[str, object] | None:
    order_row = connection.execute(
        """
        SELECT o.*, COALESCE(SUM(oi.quantity), 0) AS cart_item_count
        FROM orders AS o
        LEFT JOIN order_items AS oi ON oi.order_id = o.id
        WHERE o.id = ?
        GROUP BY o.id
        LIMIT 1
        """,
        (order_id,),
    ).fetchone()
    if order_row is None:
        return None
    current_status = order_row["status"]
    if current_status in {"sold", "canceled"} and current_status != status:
        raise ValueError("Completed orders cannot be moved back to a different manager status.")

    with connection:
        connection.execute(
            "UPDATE orders SET status = ? WHERE id = ?",
            (status, order_id),
        )

    refreshed_row = connection.execute(
        """
        SELECT o.*, COALESCE(SUM(oi.quantity), 0) AS cart_item_count
        FROM orders AS o
        LEFT JOIN order_items AS oi ON oi.order_id = o.id
        WHERE o.id = ?
        GROUP BY o.id
        LIMIT 1
        """,
        (order_id,),
    ).fetchone()
    return _order_summary_from_row(refreshed_row)


def get_sales_summary(connection: sqlite3.Connection, start_date: date, end_date: date) -> dict[str, object]:
    rows = connection.execute(
        """
        SELECT
            date(created_at) AS order_day,
            SUM(CASE WHEN status = 'sold' THEN 1 ELSE 0 END) AS sold_order_count,
            SUM(CASE WHEN status = 'sold' THEN subtotal_cents ELSE 0 END) AS sold_revenue_cents,
            SUM(CASE WHEN status = 'canceled' THEN 1 ELSE 0 END) AS canceled_order_count,
            SUM(CASE WHEN status = 'canceled' THEN subtotal_cents ELSE 0 END) AS canceled_revenue_cents
        FROM orders
        WHERE date(created_at) BETWEEN ? AND ?
        GROUP BY date(created_at)
        ORDER BY date(created_at) ASC
        """,
        (start_date.isoformat(), end_date.isoformat()),
    ).fetchall()
    by_day = {
        row["order_day"]: {
            "date": row["order_day"],
            "sold_order_count": row["sold_order_count"] or 0,
            "sold_revenue_cents": row["sold_revenue_cents"] or 0,
            "canceled_order_count": row["canceled_order_count"] or 0,
            "canceled_revenue_cents": row["canceled_revenue_cents"] or 0,
        }
        for row in rows
    }

    points: list[dict[str, object]] = []
    current = start_date
    while current <= end_date:
        key = current.isoformat()
        points.append(
            by_day.get(
                key,
                {
                    "date": key,
                    "sold_order_count": 0,
                    "sold_revenue_cents": 0,
                    "canceled_order_count": 0,
                    "canceled_revenue_cents": 0,
                },
            )
        )
        current += timedelta(days=1)

    totals = {
        "sold_order_count": sum(point["sold_order_count"] for point in points),
        "sold_revenue_cents": sum(point["sold_revenue_cents"] for point in points),
        "canceled_order_count": sum(point["canceled_order_count"] for point in points),
        "canceled_revenue_cents": sum(point["canceled_revenue_cents"] for point in points),
    }
    return {
        "start_date": start_date.isoformat(),
        "end_date": end_date.isoformat(),
        "points": points,
        "totals": totals,
    }


def get_connection():
    connection = sqlite3.connect(DATABASE_PATH, check_same_thread=False)
    connection.row_factory = sqlite3.Row
    try:
        yield connection
    finally:
        connection.close()
