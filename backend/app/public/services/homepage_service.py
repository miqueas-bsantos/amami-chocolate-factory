from __future__ import annotations

import sqlite3

from fastapi import HTTPException

from ..models.homepage import HomepagePayload, HeroContent, PromotionCard
from ..repositories.product_repository import get_featured_product, get_hero_product, get_product_image_variant_map, list_active_promotions, list_paginated_products
from .product_catalog_service import section_description, section_title, to_product_card, to_product_detail


def build_homepage_payload(connection: sqlite3.Connection, page: int, page_size: int) -> HomepagePayload:
    hero_product = get_hero_product(connection)
    featured_product = get_featured_product(connection)
    if hero_product is None or featured_product is None:
        raise HTTPException(status_code=500, detail="Seed data is incomplete")

    promotions = list_active_promotions(connection)
    products, has_more, next_page = list_paginated_products(connection, page, page_size)

    return HomepagePayload(
        brand_name="Amami Chocolate Factory",
        hero=HeroContent(
            eyebrow="Luxury Bakery Experience",
            title="Pastel pastry moments designed for immediate craving.",
            description="Explore signature cakes, macarons, and plated desserts through a premium storefront built for fast browsing and elegant impulse buying.",
            primary_cta_label="Order Now",
            secondary_cta_label="Browse Collection",
            primary_cta_target="#shop",
            secondary_cta_target="#collections",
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
                "id": f"section-{page}",
                "title": section_title(page),
                "description": section_description(page),
                "products": [to_product_card(connection, product) for product in products],
            }
        ],
        next_page=next_page,
        has_more=has_more,
    )
