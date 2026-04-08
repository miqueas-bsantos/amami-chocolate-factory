from __future__ import annotations

import sqlite3

from fastapi import APIRouter, Depends, Response, status

from ...auth.dependencies import require_admin_identity
from ...database import get_connection
from ..models.admin_identity import AdminIdentityResponse
from ..models.manager_product import PromotionResponse, PromotionWriteRequest
from ..services.promotion_service import (
    create_promotion_detail,
    delete_promotion_detail,
    get_promotions,
    update_promotion_detail,
)


router = APIRouter()


@router.get("/promotions", response_model=list[PromotionResponse])
def list_promotions_route(
    connection: sqlite3.Connection = Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> list[PromotionResponse]:
    return [PromotionResponse(**item) for item in get_promotions(connection)]


@router.post("/promotions", response_model=PromotionResponse, status_code=status.HTTP_201_CREATED)
def create_promotion_route(
    payload: PromotionWriteRequest,
    connection: sqlite3.Connection = Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> PromotionResponse:
    return PromotionResponse(**create_promotion_detail(connection, payload=payload.model_dump()))


@router.patch("/promotions/{promotion_id}", response_model=PromotionResponse)
def patch_promotion_route(
    promotion_id: int,
    payload: PromotionWriteRequest,
    connection: sqlite3.Connection = Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> PromotionResponse:
    return PromotionResponse(**update_promotion_detail(connection, promotion_id=promotion_id, payload=payload.model_dump()))


@router.delete("/promotions/{promotion_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_promotion_route(
    promotion_id: int,
    connection: sqlite3.Connection = Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> Response:
    delete_promotion_detail(connection, promotion_id=promotion_id)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
