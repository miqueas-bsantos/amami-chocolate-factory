from __future__ import annotations

import sqlite3

from fastapi import APIRouter, Depends, Query

from ....database import get_connection
from ...application.services.search_storefront_products import search_storefront_products
from ...domain.models.product_search import StorefrontProductSearchResponse
from ...infrastructure.repositories.sqlite_product_search_repository import SqliteProductSearchRepository


router = APIRouter()
import time

@router.get("/api/products/search", response_model=StorefrontProductSearchResponse)
def search_products_route(
    q: str = Query(..., min_length=1),
    connection: sqlite3.Connection = Depends(get_connection),
) -> StorefrontProductSearchResponse:
    repository = SqliteProductSearchRepository(connection)
    return search_storefront_products(repository, q)
