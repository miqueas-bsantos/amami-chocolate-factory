from __future__ import annotations

import sqlite3

from ...application.services.search_manager_orders import search_manager_orders
from ...domain.models.order_search import ManagerOrderSearchPage
from ...infrastructure.repositories.sqlite_order_search_repository import SqliteOrderSearchRepository


def search_manager_orders_page(
    connection: sqlite3.Connection,
    *,
    raw_query: str,
    page: int,
    page_size: int,
) -> ManagerOrderSearchPage:
    repository = SqliteOrderSearchRepository(connection)
    return search_manager_orders(repository, raw_query, page, page_size)