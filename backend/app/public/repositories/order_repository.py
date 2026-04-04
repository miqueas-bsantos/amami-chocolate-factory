from __future__ import annotations

import sqlite3


def create_order(
    connection: sqlite3.Connection,
    *,
    order_number: str,
    customer_name: str,
    customer_email: str,
    customer_phone: str | None,
    delivery_notes: str | None,
    subtotal_cents: int,
    status: str,
) -> int:
    cursor = connection.execute(
        """
        INSERT INTO orders (
            order_number, customer_name, customer_email, customer_phone,
            delivery_notes, subtotal_cents, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (
            order_number,
            customer_name,
            customer_email,
            customer_phone,
            delivery_notes,
            subtotal_cents,
            status,
        ),
    )
    return int(cursor.lastrowid)


def add_order_item(
    connection: sqlite3.Connection,
    *,
    order_id: int,
    product_id: int,
    product_name: str,
    quantity: int,
    unit_price_cents: int,
    line_total_cents: int,
) -> None:
    connection.execute(
        """
        INSERT INTO order_items (
            order_id, product_id, product_name, quantity,
            unit_price_cents, line_total_cents
        ) VALUES (?, ?, ?, ?, ?, ?)
        """,
        (order_id, product_id, product_name, quantity, unit_price_cents, line_total_cents),
    )


def decrement_product_inventory(connection: sqlite3.Connection, *, product_id: int, quantity: int) -> None:
    connection.execute(
        "UPDATE products SET inventory_count = inventory_count - ? WHERE id = ?",
        (quantity, product_id),
    )
