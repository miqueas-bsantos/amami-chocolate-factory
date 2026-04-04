from __future__ import annotations

import sqlite3

from fastapi import HTTPException

from ..models.homepage import CatalogSection, ProductPagePayload
from ..models.product import ProductCard, ProductDetail
from ..repositories.product_repository import get_product_by_slug, get_product_image_variant_map, list_paginated_products


def price_label(price_cents: int) -> str:
    return f"${price_cents / 100:.2f}"


def to_product_card(connection: sqlite3.Connection, product: sqlite3.Row) -> ProductCard:
    return ProductCard(
        id=product["id"],
        slug=product["slug"],
        name=product["name"],
        category=product["category"],
        collection=product["collection"],
        tagline=product["tagline"],
        price_cents=product["price_cents"],
        price_label=price_label(product["price_cents"]),
        image_url=product["image_url"],
        image_variants=get_product_image_variant_map(connection, product["id"], product["image_url"]),
        accent_from=product["accent_from"],
        accent_to=product["accent_to"],
        inventory_count=product["inventory_count"],
    )


def to_product_detail(connection: sqlite3.Connection, product: sqlite3.Row) -> ProductDetail:
    base = to_product_card(connection, product)
    return ProductDetail(**base.model_dump(), description=product["description"])


def section_title(page: int) -> str:
    titles = {
        1: "Best Sellers",
        2: "Celebration Favourites",
        3: "Afternoon Indulgence",
    }
    return titles.get(page, f"Bakery Edit {page}")


def section_description(page: int) -> str:
    descriptions = {
        1: "Start with the products customers reach for first.",
        2: "Layered cakes and pastries selected for gifting and milestone moments.",
        3: "Lighter pastries and plated desserts designed for lingering browsing.",
    }
    return descriptions.get(page, "A curated continuation of the Amami collection.")


def build_product_page(connection: sqlite3.Connection, page: int, page_size: int) -> ProductPagePayload:
    products, has_more, next_page = list_paginated_products(connection, page, page_size)
    return ProductPagePayload(
        section=CatalogSection(
            id=f"section-{page}",
            title=section_title(page),
            description=section_description(page),
            products=[to_product_card(connection, product) for product in products],
        ),
        next_page=next_page,
        has_more=has_more,
    )


def get_product_detail(connection: sqlite3.Connection, product_slug: str) -> ProductDetail:
    product = get_product_by_slug(connection, product_slug)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return to_product_detail(connection, product)
