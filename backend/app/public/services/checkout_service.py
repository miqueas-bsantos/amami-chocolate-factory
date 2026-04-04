from __future__ import annotations

import sqlite3
from uuid import uuid4

from fastapi import HTTPException

from ..models.checkout import CheckoutLineItem, CheckoutRequest, CheckoutResponse
from ..repositories.order_repository import add_order_item, create_order, decrement_product_inventory
from ..repositories.product_repository import get_product_by_id
from .product_catalog_service import price_label


def checkout_order(connection: sqlite3.Connection, payload: CheckoutRequest) -> CheckoutResponse:
    customer_name = payload.customer_name.strip()
    customer_email = payload.customer_email.strip()

    if not customer_name:
        raise HTTPException(status_code=400, detail="Customer name is required")
    if not customer_email:
        raise HTTPException(status_code=400, detail="Customer email is required")
    if not payload.items:
        raise HTTPException(status_code=400, detail="At least one cart item is required")

    line_items: list[CheckoutLineItem] = []
    subtotal_cents = 0

    for item in payload.items:
        if item.quantity < 1:
            raise HTTPException(status_code=400, detail="Each cart item must have a quantity of at least 1")

        product = get_product_by_id(connection, item.product_id)
        if product is None:
            raise HTTPException(status_code=404, detail="One of the selected products no longer exists")
        if product["inventory_count"] < item.quantity:
            raise HTTPException(status_code=409, detail=f"{product['name']} is unavailable in the requested quantity")

        line_total_cents = product["price_cents"] * item.quantity
        subtotal_cents += line_total_cents
        line_items.append(
            CheckoutLineItem(
                product_id=product["id"],
                name=product["name"],
                quantity=item.quantity,
                unit_price_cents=product["price_cents"],
                unit_price_label=price_label(product["price_cents"]),
                line_total_cents=line_total_cents,
                line_total_label=price_label(line_total_cents),
            )
        )

    order_number = f"AM-{uuid4().hex[:8].upper()}"

    with connection:
        order_id = create_order(
            connection,
            order_number=order_number,
            customer_name=customer_name,
            customer_email=customer_email,
            customer_phone=payload.customer_phone.strip() if payload.customer_phone else None,
            delivery_notes=payload.delivery_notes.strip() if payload.delivery_notes else None,
            subtotal_cents=subtotal_cents,
            status="pending",
        )
        for line_item in line_items:
            add_order_item(
                connection,
                order_id=order_id,
                product_id=line_item.product_id,
                product_name=line_item.name,
                quantity=line_item.quantity,
                unit_price_cents=line_item.unit_price_cents,
                line_total_cents=line_item.line_total_cents,
            )
            decrement_product_inventory(connection, product_id=line_item.product_id, quantity=line_item.quantity)

    return CheckoutResponse(
        order_id=order_id,
        order_number=order_number,
        status="pending",
        customer_name=customer_name,
        subtotal_cents=subtotal_cents,
        subtotal_label=price_label(subtotal_cents),
        items=line_items,
        message="Order received. A bakery specialist will follow up shortly.",
    )
