from pydantic import BaseModel


class ProductPromotionPayload(BaseModel):
    badge_text: str | None = None
    promo_description: str | None = None
    sale_price_cents: int | None = None
    is_active: bool = False
    starts_at: str | None = None
    ends_at: str | None = None


class ProductPromotionResponse(ProductPromotionPayload):
    pass


class ProductImageResponse(BaseModel):
    id: int
    product_id: int
    file_name: str
    content_type: str
    storage_path: str
    public_url: str
    sort_order: int
    is_primary: bool
    created_at: str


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
    accent_from: str
    accent_to: str
    primary_image_url: str | None = None
    promo: ProductPromotionResponse | None = None
    created_at: str | None = None
    updated_at: str | None = None


class ManagerProductDetailResponse(ManagerProductSummaryResponse):
    images: list[ProductImageResponse] = []


class ManagerProductsPageResponse(BaseModel):
    items: list[ManagerProductSummaryResponse]
    page: int
    page_size: int
    total_items: int
    total_pages: int
    has_previous_page: bool
    has_next_page: bool
    search_term: str | None = None
