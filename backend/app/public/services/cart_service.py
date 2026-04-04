from __future__ import annotations

import sqlite3

from fastapi import HTTPException

from ..models.cart import CartItemRequest, CartItemResponse
from ..repositories.product_repository import get_product_by_id
from .product_catalog_service import price_label


def add_cart_item(connection: sqlite3.Connection, payload: CartItemRequest) -> CartItemResponse:
    product = get_product_by_id(connection, payload.product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    if payload.quantity < 1:
        raise HTTPException(status_code=400, detail="Quantity must be at least 1")
    if product["inventory_count"] < payload.quantity:
        raise HTTPException(status_code=409, detail="Item is currently unavailable in the requested quantity")

    return CartItemResponse(
        product_id=product["id"],
        slug=product["slug"],
        name=product["name"],
        quantity=payload.quantity,
        price_cents=product["price_cents"],
        price_label=price_label(product["price_cents"]),
        message=f"{product['name']} added to cart.",
    )
