from __future__ import annotations

from fastapi import HTTPException, status

from ..repositories.manager_order_repository import fetch_manager_order_detail, list_manager_orders, set_manager_order_status


def get_orders_page(connection, *, page: int, page_size: int) -> dict[str, object]:
    return list_manager_orders(connection, page, page_size)


def get_order_detail(connection, *, order_id: int) -> dict[str, object]:
    order = fetch_manager_order_detail(connection, order_id)
    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found.")
    return order


def update_order_status(connection, *, order_id: int, next_status: str) -> dict[str, object]:
    try:
        order = set_manager_order_status(connection, order_id, next_status)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc
    if order is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found.")
    return order
