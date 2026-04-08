from __future__ import annotations

import sqlite3

from ...database import (
    add_product_image,
    create_manager_product,
    delete_product_image,
    get_manager_product_detail,
    get_manager_products,
    reorder_product_images,
    set_single_hero_product,
    update_manager_product,
    update_product_image_primary,
)


def list_manager_products(connection: sqlite3.Connection, page: int, page_size: int) -> dict[str, object]:
    return get_manager_products(connection, page=page, page_size=page_size)


def fetch_manager_product_detail(connection: sqlite3.Connection, product_id: int) -> dict[str, object] | None:
    return get_manager_product_detail(connection, product_id)


def create_product(connection: sqlite3.Connection, payload: dict[str, object]) -> dict[str, object]:
    return create_manager_product(connection, payload)


def update_product(connection: sqlite3.Connection, product_id: int, payload: dict[str, object]) -> dict[str, object] | None:
    return update_manager_product(connection, product_id, payload)


def create_product_image(
    connection: sqlite3.Connection,
    *,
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
    return add_product_image(
        connection,
        product_id=product_id,
        file_name=file_name,
        content_type=content_type,
        storage_path=storage_path,
        public_url=public_url,
        width=width,
        height=height,
        is_primary=is_primary,
        variants=variants,
    )


def set_product_image_primary(connection: sqlite3.Connection, product_id: int, image_id: int, is_primary: bool) -> dict[str, object] | None:
    return update_product_image_primary(connection, product_id, image_id, is_primary)


def reorder_images(connection: sqlite3.Connection, product_id: int, image_ids: list[int]) -> dict[str, object] | None:
    return reorder_product_images(connection, product_id, image_ids)


def remove_product_image(connection: sqlite3.Connection, product_id: int, image_id: int) -> dict[str, object] | None:
    return delete_product_image(connection, product_id, image_id)


def set_product_hero(connection: sqlite3.Connection, product_id: int) -> dict[str, int | bool | None] | None:
    return set_single_hero_product(connection, product_id)
