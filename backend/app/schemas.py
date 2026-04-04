from typing import Literal

from pydantic import BaseModel


class ProductCard(BaseModel):
    id: int
    slug: str
    name: str
    category: str
    collection: str
    tagline: str
    price_cents: int
    price_label: str
    image_url: str
    accent_from: str
    accent_to: str
    inventory_count: int


class ProductDetail(ProductCard):
    description: str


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
    accent_from: str
    accent_to: str


class CatalogSection(BaseModel):
    id: str
    title: str
    description: str
    products: list[ProductCard]


class HomepagePayload(BaseModel):
    brand_name: str
    hero: HeroContent
    featured_product: ProductDetail
    promotions: list[PromotionCard]
    sections: list[CatalogSection]
    next_page: int | None
    has_more: bool


class ProductPagePayload(BaseModel):
    section: CatalogSection
    next_page: int | None
    has_more: bool


class CartItemRequest(BaseModel):
    product_id: int
    quantity: int = 1


class CartItemResponse(BaseModel):
    product_id: int
    slug: str
    name: str
    quantity: int
    price_cents: int
    price_label: str
    message: str


class CheckoutItemRequest(BaseModel):
    product_id: int
    quantity: int


class CheckoutRequest(BaseModel):
    customer_name: str
    customer_email: str
    customer_phone: str | None = None
    delivery_notes: str | None = None
    items: list[CheckoutItemRequest]


class CheckoutLineItem(BaseModel):
    product_id: int
    name: str
    quantity: int
    unit_price_cents: int
    unit_price_label: str
    line_total_cents: int
    line_total_label: str


class CheckoutResponse(BaseModel):
    order_id: int
    order_number: str
    status: str
    customer_name: str
    subtotal_cents: int
    subtotal_label: str
    items: list[CheckoutLineItem]
    message: str


class AdminIdentityResponse(BaseModel):
    subject: str
    email: str | None = None
    display_name: str
    groups: list[str]
    is_admin: bool = True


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


class ManagerOrderItemResponse(BaseModel):
    id: int
    order_id: int
    product_id: int
    product_name: str
    quantity: int
    unit_price_cents: int
    line_total_cents: int


class ManagerOrderSummaryResponse(BaseModel):
    id: int
    order_number: str
    created_at: str
    status: Literal["pending", "sold", "canceled"]
    subtotal_cents: int
    cart_item_count: int
    client_notes: str | None = None


class ManagerOrdersPageResponse(BaseModel):
    items: list[ManagerOrderSummaryResponse]
    page: int
    page_size: int
    total_items: int
    total_pages: int
    has_previous_page: bool
    has_next_page: bool


class ManagerOrderDetailResponse(ManagerOrderSummaryResponse):
    customer_name: str
    customer_email: str
    customer_phone: str | None = None
    items: list[ManagerOrderItemResponse]


class ManagerOrderStatusUpdateRequest(BaseModel):
    status: Literal["pending", "sold", "canceled"]


class ManagerSalesSummaryPointResponse(BaseModel):
    date: str
    sold_order_count: int
    sold_revenue_cents: int
    canceled_order_count: int
    canceled_revenue_cents: int


class ManagerSalesSummaryTotalsResponse(BaseModel):
    sold_order_count: int
    sold_revenue_cents: int
    canceled_order_count: int
    canceled_revenue_cents: int


class ManagerSalesSummaryResponse(BaseModel):
    start_date: str
    end_date: str
    points: list[ManagerSalesSummaryPointResponse]
    totals: ManagerSalesSummaryTotalsResponse
