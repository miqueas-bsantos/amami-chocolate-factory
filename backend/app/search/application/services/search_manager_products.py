from __future__ import annotations

from fastapi import HTTPException, status

from ..repositories.search_repository import SearchRepository
from ...domain.models.product_search import ManagerProductSearchPage
from ...domain.services.query_normalization_service import build_search_query


def search_manager_products(repository: SearchRepository, raw_query: str, page: int, page_size: int) -> ManagerProductSearchPage:
    query = build_search_query(raw_query, "manager-products")
    if query.is_empty:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="A search query is required.")
    return repository.search_manager_products(query, page, page_size)