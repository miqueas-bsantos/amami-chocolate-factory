from __future__ import annotations

from pathlib import Path
from uuid import uuid4

from fastapi import HTTPException, UploadFile, status

from ..repositories.manager_product_repository import (
    create_product,
    create_product_image,
    fetch_manager_product_detail,
    list_manager_products,
    remove_product_image,
    reorder_images,
    set_product_hero,
    set_product_image_primary,
    update_product,
)
from ...storage import ProductImageStorageError, delete_product_image_asset, store_product_image_bundle


def get_products_page(connection, *, page: int, page_size: int) -> dict[str, object]:
    return list_manager_products(connection, page, page_size)


def get_product_detail(connection, *, product_id: int) -> dict[str, object]:
    product = fetch_manager_product_detail(connection, product_id)
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    return product


def create_product_detail(connection, *, payload: dict[str, object]) -> dict[str, object]:
    try:
        return create_product(connection, payload)
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="The product could not be created.") from exc


def update_product_detail(connection, *, product_id: int, payload: dict[str, object]) -> dict[str, object]:
    try:
        product = update_product(connection, product_id, payload)
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="The product could not be updated.") from exc
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    return product


def upload_image(
    connection,
    *,
    product_id: int,
    file: UploadFile,
    is_primary: bool,
    product_uploads_dir: Path,
) -> dict[str, object]:
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only image uploads are supported.")
    if fetch_manager_product_detail(connection, product_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")

    payload = file.file.read()
    if not payload:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="The uploaded file is empty.")

    suffix = Path(file.filename or "upload.bin").suffix or ".bin"
    generated_name = f"{uuid4().hex}{suffix.lower()}"
    try:
        stored_image = store_product_image_bundle(payload, generated_name, file.content_type, product_uploads_dir)
    except ProductImageStorageError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc)) from exc

    image = create_product_image(
        connection,
        product_id=product_id,
        file_name=stored_image["file_name"],
        content_type=stored_image["content_type"],
        storage_path=stored_image["storage_path"],
        public_url=stored_image["public_url"],
        width=stored_image["width"],
        height=stored_image["height"],
        is_primary=is_primary,
        variants=stored_image["variants"],
    )
    if image is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    return image


def update_image_primary(connection, *, product_id: int, image_id: int, is_primary: bool) -> dict[str, object]:
    product = set_product_image_primary(connection, product_id, image_id, is_primary)
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product image not found.")
    return product


def reorder_product_image_list(connection, *, product_id: int, image_ids: list[int]) -> dict[str, object]:
    try:
        product = reorder_images(connection, product_id, image_ids)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product images not found.")
    return product


def delete_product_image_asset_entry(connection, *, product_id: int, image_id: int) -> dict[str, object]:
    product_detail = fetch_manager_product_detail(connection, product_id)
    if product_detail is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    image = next((item for item in product_detail.get("images", []) if item["id"] == image_id), None)
    if image is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product image not found.")
    try:
        for variant in image.get("variants", []):
            delete_product_image_asset(variant["storage_path"])
        delete_product_image_asset(image["storage_path"])
    except ProductImageStorageError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc)) from exc
    product = remove_product_image(connection, product_id, image_id)
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product image not found.")
    return product


def assign_product_hero(connection, *, product_id: int) -> dict[str, int | bool | None]:
    hero_assignment = set_product_hero(connection, product_id)
    if hero_assignment is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    return hero_assignment
