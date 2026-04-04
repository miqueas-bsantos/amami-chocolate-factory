import sqlite3

from fastapi import APIRouter, Depends, Query

from ...database import get_connection
from ..models.homepage import ProductPagePayload
from ..models.product import ProductDetail
from ..services.product_catalog_service import build_product_page, get_product_detail


router = APIRouter()


@router.get("/api/products", response_model=ProductPagePayload)
def get_products(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=4, ge=1, le=8),
    connection: sqlite3.Connection = Depends(get_connection),
) -> ProductPagePayload:
    return build_product_page(connection, page, page_size)


@router.get("/api/products/{product_slug}", response_model=ProductDetail)
def get_product(product_slug: str, connection: sqlite3.Connection = Depends(get_connection)) -> ProductDetail:
    return get_product_detail(connection, product_slug)
