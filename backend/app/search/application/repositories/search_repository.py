from __future__ import annotations

from typing import Protocol

from ...domain.models.order_search import ManagerOrderSearchPage
from ...domain.models.product_search import ManagerProductSearchPage, StorefrontProductSearchResponse
from ...domain.models.search_query import SearchQuery


class SearchRepository(Protocol):
    def search_storefront_products(self, query: SearchQuery) -> StorefrontProductSearchResponse:
        ...

    def search_manager_products(self, query: SearchQuery, page: int, page_size: int) -> ManagerProductSearchPage:
        ...

    def search_manager_orders(self, query: SearchQuery, page: int, page_size: int) -> ManagerOrderSearchPage:
        ...
