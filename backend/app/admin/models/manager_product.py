from pydantic import BaseModel, Field

from ...public.models.product import ProductImageVariantMap


class ProductPromotionPayload(BaseModel):
    badge_text: str | None = None
    promo_description: str | None = None
    sale_price_cents: int | None = None
    is_active: bool = False
    starts_at: str | None = None
    ends_at: str | None = None


class ProductPromotionResponse(ProductPromotionPayload):
    pass


class ProductImageVariantResponse(BaseModel):
    id: int | None = None
    image_id: int | None = None
    surface_key: str
    variant_key: str
    storage_path: str
    public_url: str
    width: int | None = None
    height: int | None = None
    quality_label: str | None = None
    created_at: str | None = None


class ProductImageResponse(BaseModel):
    id: int
    product_id: int
    file_name: str
    content_type: str
    storage_path: str
    public_url: str
    width: int | None = None
    height: int | None = None
    sort_order: int
    is_primary: bool
    created_at: str
    variants: list[ProductImageVariantResponse] = Field(default_factory=list)


class ProductImageUpdateRequest(BaseModel):
    is_primary: bool


class ProductImageReorderRequest(BaseModel):
    image_ids: list[int]


class ManagerProductWriteRequest(BaseModel):
    slug: str
    name: str
    category: str
    collection: str
    tagline: str
    description: str
    price_cents: int
    inventory_count: int
    accent_from: str
    accent_to: str
    promo: ProductPromotionPayload | None = None


class ManagerProductSummaryResponse(BaseModel):
    id: int
    slug: str
    name: str
    category: str
    collection: str
    tagline: str
    description: str
    price_cents: int
    inventory_count: int
    is_featured: bool = False
    is_hero: bool = False
    accent_from: str
    accent_to: str
    primary_image_url: str | None = None
    image_variants: ProductImageVariantMap | None = None
    promo: ProductPromotionResponse | None = None
    created_at: str | None = None
    updated_at: str | None = None


class ManagerProductDetailResponse(ManagerProductSummaryResponse):
    images: list[ProductImageResponse] = Field(default_factory=list)


class ManagerProductsPageResponse(BaseModel):
    items: list[ManagerProductSummaryResponse]
    page: int
    page_size: int
    total_items: int
    total_pages: int
    has_previous_page: bool
    has_next_page: bool
    search_term: str | None = None


class PromotionWriteRequest(BaseModel):
    title: str
    eyebrow: str
    description: str
    cta_label: str
    target_slug: str
    accent_from: str
    accent_to: str
    is_active: bool = True


class PromotionResponse(PromotionWriteRequest):
    id: int


class HeroAssignmentResponse(BaseModel):
    product_id: int
    is_hero: bool
    replaced_product_id: int | None = None
