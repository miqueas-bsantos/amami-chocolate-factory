from __future__ import annotations

from datetime import date, timedelta
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, Request, UploadFile, status

from ..auth.dependencies import require_admin_identity
from ..database import (
    MANAGER_PAGE_SIZE,
    add_product_image,
    create_manager_product,
    delete_product_image,
    get_connection,
    get_manager_order_detail,
    get_manager_orders,
    get_manager_product_detail,
    get_manager_products,
    reorder_product_images,
    get_sales_summary,
    update_product_image_primary,
    update_manager_order_status,
    update_manager_product,
)
from ..schemas import (
    AdminIdentityResponse,
    ManagerOrderDetailResponse,
    ManagerOrderStatusUpdateRequest,
    ManagerOrderSummaryResponse,
    ManagerOrdersPageResponse,
    ManagerProductDetailResponse,
    ManagerProductsPageResponse,
    ManagerProductWriteRequest,
    ProductImageReorderRequest,
    ManagerSalesSummaryResponse,
    ProductImageResponse,
    ProductImageUpdateRequest,
)
from ..storage import ProductImageStorageError, delete_product_image_asset, store_product_image


router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/me", response_model=AdminIdentityResponse)
def get_admin_me(current_admin: AdminIdentityResponse = Depends(require_admin_identity)) -> AdminIdentityResponse:
    return current_admin


@router.get("/orders", response_model=ManagerOrdersPageResponse)
def list_manager_orders(
    page: int = Query(default=1, ge=1),
    connection=Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ManagerOrdersPageResponse:
    return ManagerOrdersPageResponse(**get_manager_orders(connection, page=page, page_size=MANAGER_PAGE_SIZE))


@router.get("/orders/{order_id}", response_model=ManagerOrderDetailResponse)
def get_manager_order(
    order_id: int,
    connection=Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ManagerOrderDetailResponse:
    order = get_manager_order_detail(connection, order_id)
    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found.")
    return ManagerOrderDetailResponse(**order)


@router.patch("/orders/{order_id}/status", response_model=ManagerOrderSummaryResponse)
def patch_manager_order_status(
    order_id: int,
    payload: ManagerOrderStatusUpdateRequest,
    connection=Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ManagerOrderSummaryResponse:
    try:
        order = update_manager_order_status(connection, order_id, payload.status)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found.")
    return ManagerOrderSummaryResponse(**order)


@router.get("/sales-summary", response_model=ManagerSalesSummaryResponse)
def manager_sales_summary(
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    connection=Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ManagerSalesSummaryResponse:
    resolved_end = end_date or date.today()
    resolved_start = start_date or (resolved_end - timedelta(days=29))
    if resolved_start > resolved_end:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Start date must be on or before end date.")
    return ManagerSalesSummaryResponse(**get_sales_summary(connection, resolved_start, resolved_end))


@router.get("/products", response_model=ManagerProductsPageResponse)
def list_manager_products(
    page: int = Query(default=1, ge=1),
    connection=Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ManagerProductsPageResponse:
    return ManagerProductsPageResponse(**get_manager_products(connection, page=page, page_size=MANAGER_PAGE_SIZE))


@router.post("/products", response_model=ManagerProductDetailResponse, status_code=status.HTTP_201_CREATED)
def create_product(
    payload: ManagerProductWriteRequest,
    connection=Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ManagerProductDetailResponse:
    try:
        product = create_manager_product(connection, payload.model_dump())
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="The product could not be created.") from exc
    return ManagerProductDetailResponse(**product)


@router.patch("/products/{product_id}", response_model=ManagerProductDetailResponse)
def patch_product(
    product_id: int,
    payload: ManagerProductWriteRequest,
    connection=Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ManagerProductDetailResponse:
    try:
        product = update_manager_product(connection, product_id, payload.model_dump())
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="The product could not be updated.") from exc
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    return ManagerProductDetailResponse(**product)


@router.get("/products/{product_id}", response_model=ManagerProductDetailResponse)
def get_product(
    product_id: int,
    connection=Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ManagerProductDetailResponse:
    product = get_manager_product_detail(connection, product_id)
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    return ManagerProductDetailResponse(**product)


@router.post("/products/{product_id}/images", response_model=ProductImageResponse, status_code=status.HTTP_201_CREATED)
def upload_product_image(
    request: Request,
    product_id: int,
    file: UploadFile = File(...),
    is_primary: bool = Form(default=False),
    connection=Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ProductImageResponse:
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Only image uploads are supported.")

    if get_manager_product_detail(connection, product_id) is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")

    payload = file.file.read()
    if not payload:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="The uploaded file is empty.")

    product_uploads_dir = Path(request.app.state.product_uploads_dir)
    suffix = Path(file.filename or "upload.bin").suffix or ".bin"
    generated_name = f"{uuid4().hex}{suffix.lower()}"
    try:
        storage_path, public_url = store_product_image(payload, generated_name, file.content_type, product_uploads_dir)
    except ProductImageStorageError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc)) from exc

    image = add_product_image(
        connection,
        product_id=product_id,
        file_name=file.filename or generated_name,
        content_type=file.content_type,
        storage_path=storage_path,
        public_url=public_url,
        is_primary=is_primary,
    )
    return ProductImageResponse(**image)


@router.patch("/products/{product_id}/images/{image_id}", response_model=ManagerProductDetailResponse)
def patch_product_image(
    product_id: int,
    image_id: int,
    payload: ProductImageUpdateRequest,
    connection=Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ManagerProductDetailResponse:
    product = update_product_image_primary(connection, product_id, image_id, payload.is_primary)
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product image not found.")
    return ManagerProductDetailResponse(**product)


@router.post("/products/{product_id}/images/reorder", response_model=ManagerProductDetailResponse)
def post_product_image_reorder(
    product_id: int,
    payload: ProductImageReorderRequest,
    connection=Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ManagerProductDetailResponse:
    try:
        product = reorder_product_images(connection, product_id, payload.image_ids)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product images not found.")
    return ManagerProductDetailResponse(**product)


@router.delete("/products/{product_id}/images/{image_id}", response_model=ManagerProductDetailResponse)
def remove_product_image(
    product_id: int,
    image_id: int,
    connection=Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ManagerProductDetailResponse:
    product_detail = get_manager_product_detail(connection, product_id)
    if product_detail is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")

    image = next((item for item in product_detail.get("images", []) if item["id"] == image_id), None)
    if image is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product image not found.")

    try:
        delete_product_image_asset(image["storage_path"])
    except ProductImageStorageError as exc:
        raise HTTPException(status_code=status.HTTP_502_BAD_GATEWAY, detail=str(exc)) from exc

    product = delete_product_image(connection, product_id, image_id)
    if product is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product image not found.")
    return ManagerProductDetailResponse(**product)