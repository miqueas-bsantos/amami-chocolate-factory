from __future__ import annotations

import sqlite3
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, Query, Request, UploadFile, status

from ...auth.dependencies import require_admin_identity
from ...database import MANAGER_PAGE_SIZE, get_connection
from ...search.interface.routes.admin_products import search_manager_products_page
from ..models.admin_identity import AdminIdentityResponse
from ..models.manager_product import (
    HeroAssignmentResponse,
    ManagerProductDetailResponse,
    ManagerProductsPageResponse,
    ManagerProductWriteRequest,
    ProductImageReorderRequest,
    ProductImageResponse,
    ProductImageUpdateRequest,
)
from ..services.manager_product_service import (
    assign_product_hero,
    create_product_detail,
    delete_product_image_asset_entry,
    get_product_detail,
    get_products_page,
    reorder_product_image_list,
    update_image_primary,
    update_product_detail,
    upload_image,
)


router = APIRouter()


@router.get("/products", response_model=ManagerProductsPageResponse)
def list_manager_products_route(
    page: int = Query(default=1, ge=1),
    search: str | None = Query(default=None),
    connection: sqlite3.Connection = Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ManagerProductsPageResponse:
    if search and search.strip():
        payload = search_manager_products_page(connection, raw_query=search, page=page, page_size=MANAGER_PAGE_SIZE)
        return ManagerProductsPageResponse(**payload.model_dump())
    return ManagerProductsPageResponse(**get_products_page(connection, page=page, page_size=MANAGER_PAGE_SIZE))


@router.post("/products", response_model=ManagerProductDetailResponse, status_code=status.HTTP_201_CREATED)
def create_product_route(
    payload: ManagerProductWriteRequest,
    connection: sqlite3.Connection = Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ManagerProductDetailResponse:
    return ManagerProductDetailResponse(**create_product_detail(connection, payload=payload.model_dump()))


@router.patch("/products/{product_id}", response_model=ManagerProductDetailResponse)
def patch_product_route(
    product_id: int,
    payload: ManagerProductWriteRequest,
    connection: sqlite3.Connection = Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ManagerProductDetailResponse:
    return ManagerProductDetailResponse(**update_product_detail(connection, product_id=product_id, payload=payload.model_dump()))


@router.get("/products/{product_id}", response_model=ManagerProductDetailResponse)
def get_product_route(
    product_id: int,
    connection: sqlite3.Connection = Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ManagerProductDetailResponse:
    return ManagerProductDetailResponse(**get_product_detail(connection, product_id=product_id))


@router.post("/products/{product_id}/images", response_model=ProductImageResponse, status_code=status.HTTP_201_CREATED)
def upload_product_image_route(
    request: Request,
    product_id: int,
    file: UploadFile = File(...),
    is_primary: bool = Form(default=False),
    connection: sqlite3.Connection = Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ProductImageResponse:
    product_uploads_dir = Path(request.app.state.product_uploads_dir)
    return ProductImageResponse(**upload_image(connection, product_id=product_id, file=file, is_primary=is_primary, product_uploads_dir=product_uploads_dir))


@router.patch("/products/{product_id}/images/{image_id}", response_model=ManagerProductDetailResponse)
def patch_product_image_route(
    product_id: int,
    image_id: int,
    payload: ProductImageUpdateRequest,
    connection: sqlite3.Connection = Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ManagerProductDetailResponse:
    return ManagerProductDetailResponse(**update_image_primary(connection, product_id=product_id, image_id=image_id, is_primary=payload.is_primary))


@router.post("/products/{product_id}/images/reorder", response_model=ManagerProductDetailResponse)
def post_product_image_reorder_route(
    product_id: int,
    payload: ProductImageReorderRequest,
    connection: sqlite3.Connection = Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ManagerProductDetailResponse:
    return ManagerProductDetailResponse(**reorder_product_image_list(connection, product_id=product_id, image_ids=payload.image_ids))


@router.delete("/products/{product_id}/images/{image_id}", response_model=ManagerProductDetailResponse)
def remove_product_image_route(
    product_id: int,
    image_id: int,
    connection: sqlite3.Connection = Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ManagerProductDetailResponse:
    return ManagerProductDetailResponse(**delete_product_image_asset_entry(connection, product_id=product_id, image_id=image_id))


@router.post("/products/{product_id}/hero", response_model=HeroAssignmentResponse)
def post_product_hero_route(
    product_id: int,
    connection: sqlite3.Connection = Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> HeroAssignmentResponse:
    return HeroAssignmentResponse(**assign_product_hero(connection, product_id=product_id))
