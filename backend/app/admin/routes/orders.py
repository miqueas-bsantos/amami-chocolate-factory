from __future__ import annotations

import sqlite3

from fastapi import APIRouter, Depends, Query

from ...auth.dependencies import require_admin_identity
from ...database import MANAGER_PAGE_SIZE, get_connection
from ...search.interface.routes.admin_orders import search_manager_orders_page
from ..models.admin_identity import AdminIdentityResponse
from ..models.manager_order import (
    ManagerOrderDetailResponse,
    ManagerOrdersPageResponse,
    ManagerOrderStatusUpdateRequest,
    ManagerOrderSummaryResponse,
)
from ..services.manager_order_service import get_order_detail, get_orders_page, update_order_status


router = APIRouter()


@router.get("/orders", response_model=ManagerOrdersPageResponse)
def list_manager_orders_route(
    page: int = Query(default=1, ge=1),
    search: str | None = Query(default=None),
    connection: sqlite3.Connection = Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ManagerOrdersPageResponse:
    if search and search.strip():
        payload = search_manager_orders_page(connection, raw_query=search, page=page, page_size=MANAGER_PAGE_SIZE)
        return ManagerOrdersPageResponse(**payload.model_dump())
    return ManagerOrdersPageResponse(**get_orders_page(connection, page=page, page_size=MANAGER_PAGE_SIZE))


@router.get("/orders/{order_id}", response_model=ManagerOrderDetailResponse)
def get_manager_order_route(
    order_id: int,
    connection: sqlite3.Connection = Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ManagerOrderDetailResponse:
    return ManagerOrderDetailResponse(**get_order_detail(connection, order_id=order_id))


@router.patch("/orders/{order_id}/status", response_model=ManagerOrderSummaryResponse)
def patch_manager_order_status_route(
    order_id: int,
    payload: ManagerOrderStatusUpdateRequest,
    connection: sqlite3.Connection = Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ManagerOrderSummaryResponse:
    return ManagerOrderSummaryResponse(**update_order_status(connection, order_id=order_id, next_status=payload.status))
