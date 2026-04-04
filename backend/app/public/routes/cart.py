import sqlite3

from fastapi import APIRouter, Depends

from ...database import get_connection
from ..models.cart import CartItemRequest, CartItemResponse
from ..services.cart_service import add_cart_item


router = APIRouter()


@router.post("/api/cart/items", response_model=CartItemResponse)
def add_cart_item_route(
    payload: CartItemRequest,
    connection: sqlite3.Connection = Depends(get_connection),
) -> CartItemResponse:
    return add_cart_item(connection, payload)
