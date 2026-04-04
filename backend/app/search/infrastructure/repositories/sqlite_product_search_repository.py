from __future__ import annotations

import sqlite3

from ....public.repositories.product_repository import get_product_image_variant_map
from ...domain.models.product_search import (
    ManagerProductSearchPage,
    ManagerProductSearchResult,
    StorefrontProductSearchResponse,
    StorefrontProductSearchResult,
)
from ...domain.models.search_query import SearchQuery
from ...domain.services.query_normalization_service import normalize_search_text


class SqliteProductSearchRepository:
    def __init__(self, connection: sqlite3.Connection):
        self.connection = connection

    def search_storefront_products(self, query: SearchQuery) -> StorefrontProductSearchResponse:
        rows = self.connection.execute(
            """
            SELECT *
            FROM products
            ORDER BY is_featured DESC, is_hero DESC, id ASC
            """
        ).fetchall()
        items = [self._to_storefront_result(row) for row in rows if self._matches_product(row, query.normalized_text)]
        return StorefrontProductSearchResponse(
            query=query.raw_text,
            normalized_query=query.normalized_text,
            items=items,
            total_items=len(items),
        )

    def search_manager_products(self, query: SearchQuery, page: int, page_size: int) -> ManagerProductSearchPage:
        rows = self.connection.execute(
            """
            SELECT
                p.*,
                (
                    SELECT public_url
                    FROM product_images AS pi
                    WHERE pi.product_id = p.id
                    ORDER BY pi.is_primary DESC, pi.sort_order ASC, pi.id ASC
                    LIMIT 1
                ) AS primary_image_url
            FROM products AS p
            ORDER BY datetime(p.updated_at) DESC, p.id DESC
            """
        ).fetchall()
        filtered = [self._to_manager_result(row) for row in rows if self._matches_product(row, query.normalized_text)]
        total_items = len(filtered)
        total_pages = max(1, (total_items + page_size - 1) // page_size) if total_items else 1
        offset = (page - 1) * page_size
        items = filtered[offset: offset + page_size]
        return ManagerProductSearchPage(
            items=items,
            page=page,
            page_size=page_size,
            total_items=total_items,
            total_pages=total_pages,
            has_previous_page=page > 1,
            has_next_page=page < total_pages,
            search_term=query.raw_text,
        )

    def _matches_product(self, row: sqlite3.Row, normalized_query: str) -> bool:
        if not normalized_query:
            return True
        searchable_values = [
            row["name"],
            row["slug"],
            row["category"],
            row["collection"],
            row["tagline"],
            row["description"],
        ]
        return any(normalized_query in normalize_search_text(str(value or "")) for value in searchable_values)

    def _to_storefront_result(self, row: sqlite3.Row) -> StorefrontProductSearchResult:
        return StorefrontProductSearchResult(
            id=row["id"],
            slug=row["slug"],
            name=row["name"],
            category=row["category"],
            collection=row["collection"],
            tagline=row["tagline"],
            price_cents=row["price_cents"],
            price_label=f"${row['price_cents'] / 100:.2f}",
            image_url=row["image_url"],
            image_variants=get_product_image_variant_map(self.connection, row["id"], row["image_url"]),
            accent_from=row["accent_from"],
            accent_to=row["accent_to"],
            inventory_count=row["inventory_count"],
        )

    def _to_manager_result(self, row: sqlite3.Row) -> ManagerProductSearchResult:
        return ManagerProductSearchResult(
            id=row["id"],
            slug=row["slug"],
            name=row["name"],
            category=row["category"],
            collection=row["collection"],
            tagline=row["tagline"],
            description=row["description"],
            price_cents=row["price_cents"],
            inventory_count=row["inventory_count"],
            accent_from=row["accent_from"],
            accent_to=row["accent_to"],
            primary_image_url=row["primary_image_url"] or row["image_url"],
            image_variants=get_product_image_variant_map(self.connection, row["id"], row["primary_image_url"] or row["image_url"]),
            created_at=row["created_at"],
            updated_at=row["updated_at"],
        )
