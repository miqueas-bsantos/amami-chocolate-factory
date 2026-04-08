from __future__ import annotations

from fastapi import HTTPException, status

from ..repositories.promotion_repository import (
    create_manager_promotion,
    delete_manager_promotion,
    fetch_promotion,
    list_manager_promotions,
    promotion_has_links,
    update_manager_promotion,
)


def get_promotions(connection) -> list[dict[str, object]]:
    return list_manager_promotions(connection)


def create_promotion_detail(connection, *, payload: dict[str, object]) -> dict[str, object]:
    try:
        return create_manager_promotion(connection, payload)
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="The promotion could not be created.") from exc


def update_promotion_detail(connection, *, promotion_id: int, payload: dict[str, object]) -> dict[str, object]:
    try:
        promotion = update_manager_promotion(connection, promotion_id, payload)
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="The promotion could not be updated.") from exc
    if promotion is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Promotion not found.")
    return promotion


def delete_promotion_detail(connection, *, promotion_id: int) -> None:
    promotion = fetch_promotion(connection, promotion_id)
    if promotion is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Promotion not found.")
    if promotion_has_links(connection, promotion_id):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Promotion cannot be deleted while linked products still exist.",
        )
    if not delete_manager_promotion(connection, promotion_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Promotion not found.")
