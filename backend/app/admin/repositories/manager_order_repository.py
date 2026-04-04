from __future__ import annotations

import sqlite3
from datetime import date

from ...database import get_manager_order_detail, get_manager_orders, get_sales_summary, update_manager_order_status


def list_manager_orders(connection: sqlite3.Connection, page: int, page_size: int) -> dict[str, object]:
    return get_manager_orders(connection, page=page, page_size=page_size)


def fetch_manager_order_detail(connection: sqlite3.Connection, order_id: int) -> dict[str, object] | None:
    return get_manager_order_detail(connection, order_id)


def set_manager_order_status(connection: sqlite3.Connection, order_id: int, status: str) -> dict[str, object] | None:
    return update_manager_order_status(connection, order_id, status)


def fetch_sales_summary(connection: sqlite3.Connection, start_date: date, end_date: date) -> dict[str, object]:
    return get_sales_summary(connection, start_date, end_date)
