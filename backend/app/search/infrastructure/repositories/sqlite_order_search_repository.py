from __future__ import annotations

import sqlite3

from ...domain.models.order_search import ManagerOrderSearchPage, ManagerOrderSearchResult
from ...domain.models.search_query import SearchQuery
from ...domain.services.query_normalization_service import normalize_search_text


class SqliteOrderSearchRepository:
    def __init__(self, connection: sqlite3.Connection):
        self.connection = connection

    def search_manager_orders(self, query: SearchQuery, page: int, page_size: int) -> ManagerOrderSearchPage:
        rows = self.connection.execute(
            """
            SELECT
                o.*,
                COALESCE((
                    SELECT SUM(oi.quantity)
                    FROM order_items AS oi
                    WHERE oi.order_id = o.id
                ), 0) AS cart_item_count
            FROM orders AS o
            ORDER BY datetime(o.created_at) DESC, o.id DESC
            """
        ).fetchall()
        filtered = [self._to_result(row) for row in rows if self._matches_order(row, query.normalized_text)]
        total_items = len(filtered)
        total_pages = max(1, (total_items + page_size - 1) // page_size) if total_items else 1
        offset = (page - 1) * page_size
        items = filtered[offset: offset + page_size]
        return ManagerOrderSearchPage(
            items=items,
            page=page,
            page_size=page_size,
            total_items=total_items,
            total_pages=total_pages,
            has_previous_page=page > 1,
            has_next_page=page < total_pages,
            search_term=query.raw_text,
        )

    def _matches_order(self, row: sqlite3.Row, normalized_query: str) -> bool:
        if not normalized_query:
            return True
        searchable_values = [
            row["order_number"],
            row["customer_name"],
            row["customer_email"],
            row["customer_phone"],
        ]
        return any(normalized_query in normalize_search_text(str(value or "")) for value in searchable_values)

    def _to_result(self, row: sqlite3.Row) -> ManagerOrderSearchResult:
        return ManagerOrderSearchResult(
            id=row["id"],
            order_number=row["order_number"],
            created_at=row["created_at"],
            status=row["status"],
            subtotal_cents=row["subtotal_cents"],
            cart_item_count=row["cart_item_count"],
            client_notes=row["delivery_notes"],
            customer_name=row["customer_name"],
            customer_email=row["customer_email"],
            customer_phone=row["customer_phone"],
        )