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
