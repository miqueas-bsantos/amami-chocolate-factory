from __future__ import annotations

import sqlite3

from fastapi import HTTPException

from ..models.homepage import HomepagePayload, HeroContent, PromotionCard
from ..repositories.product_repository import (
    get_featured_product,
    get_hero_product,
    get_product_image_variant_map,
    list_paginated_products,
    list_active_promotions,
    list_best_selling_products,
    list_featured_products,
    list_products_excluding_ids,
)
from .product_catalog_service import to_product_card, to_product_detail


def build_homepage_payload(connection: sqlite3.Connection, page: int, page_size: int) -> HomepagePayload:
    hero_product = get_hero_product(connection)
    featured_product = get_featured_product(connection)
    if hero_product is None or featured_product is None:
        raise HTTPException(status_code=500, detail="Seed data is incomplete")

    promotions = list_active_promotions(connection)
    best_sellers = list_best_selling_products(connection, limit=page_size)
    best_seller_ids = {row["id"] for row in best_sellers}

    featured_products = [row for row in list_featured_products(connection, limit=page_size * 2) if row["id"] not in best_seller_ids]
    featured_products = featured_products[:page_size]
    featured_ids = {row["id"] for row in featured_products}

    more_products = list_products_excluding_ids(connection, best_seller_ids | featured_ids, limit=page_size * 2)
    _, has_more, next_page = list_paginated_products(connection, page, page_size)

    return HomepagePayload(
        brand_name="Amami Chocolate Factory",
        hero=HeroContent(
            eyebrow="Luxury Bakery Experience",
            title="Pastel pastry moments designed for immediate craving.",
            description="Explore signature cakes, macarons, and plated desserts through a premium storefront built for fast browsing and elegant impulse buying.",
            primary_cta_label="Order Now",
            secondary_cta_label="Browse Collection",
            primary_cta_target="#shop",
            secondary_cta_target="#celebration-favourites",
            image_url=hero_product["image_url"],
            image_variants=get_product_image_variant_map(connection, hero_product["id"], hero_product["image_url"]),
            accent_from=hero_product["accent_from"],
            accent_to=hero_product["accent_to"],
        ),
        featured_product=to_product_detail(connection, featured_product),
        promotions=[
            PromotionCard(
                id=item["id"],
                eyebrow=item["eyebrow"],
                title=item["title"],
                description=item["description"],
                cta_label=item["cta_label"],
                target_slug=item["target_slug"],
                accent_from=item["accent_from"],
                accent_to=item["accent_to"],
            )
            for item in promotions
        ],
        sections=[
            {
                "id": "best-sellers",
                "title": "Best Sellers",
                "description": "Start with the products customers order most often.",
                "products": [to_product_card(connection, product) for product in best_sellers],
            },
            {
                "id": "celebration-favourites",
                "title": "Celebration Favourites",
                "description": "Featured picks curated for gifting and celebration tables.",
                "products": [to_product_card(connection, product) for product in featured_products],
            },
            {
                "id": "more-products",
                "title": "More Products",
                "description": "Explore the rest of the collection in one place.",
                "products": [to_product_card(connection, product) for product in more_products],
            },
        ],
        next_page=next_page,
        has_more=has_more,
    )
