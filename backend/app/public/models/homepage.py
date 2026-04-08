from typing import Literal

from pydantic import BaseModel

from .product import ProductCard, ProductDetail, ProductImageVariantMap


class PromotionCard(BaseModel):
    id: int
    eyebrow: str
    title: str
    description: str
    cta_label: str
    target_slug: str
    accent_from: str
    accent_to: str


class HeroContent(BaseModel):
    eyebrow: str
    title: str
    description: str
    primary_cta_label: str
    secondary_cta_label: str
    primary_cta_target: str
    secondary_cta_target: str
    image_url: str
    image_variants: ProductImageVariantMap | None = None
    accent_from: str
    accent_to: str


class CatalogSection(BaseModel):
    id: str
    title: str
    description: str
    products: list[ProductCard]


class HomepageSectionAssignment(BaseModel):
    section_key: Literal["best-sellers", "celebration-favourites", "more-products"]
    products: list[ProductCard]


class HomepagePayload(BaseModel):
    brand_name: str
    hero: HeroContent
    featured_product: ProductDetail | None = None
    promotions: list[PromotionCard]
    sections: list[CatalogSection]
    next_page: int | None
    has_more: bool


class ProductPagePayload(BaseModel):
    section: CatalogSection
    next_page: int | None
    has_more: bool
