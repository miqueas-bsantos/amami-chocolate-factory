from __future__ import annotations

import sqlite3

from ...application.services.search_manager_products import search_manager_products
from ...domain.models.product_search import ManagerProductSearchPage
from ...infrastructure.repositories.sqlite_product_search_repository import SqliteProductSearchRepository


def search_manager_products_page(
    connection: sqlite3.Connection,
    *,
    raw_query: str,
    page: int,
    page_size: int,
) -> ManagerProductSearchPage:
    repository = SqliteProductSearchRepository(connection)
    return search_manager_products(repository, raw_query, page, page_size)