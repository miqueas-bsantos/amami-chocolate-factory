from pydantic import BaseModel

from ....public.models.product import ProductImageVariantMap


class StorefrontProductSearchResult(BaseModel):
    id: int
    slug: str
    name: str
    category: str
    collection: str
    tagline: str
    price_cents: int
    price_label: str
    image_url: str
    image_variants: ProductImageVariantMap | None = None
    accent_from: str
    accent_to: str
    inventory_count: int


class StorefrontProductSearchResponse(BaseModel):
    query: str
    normalized_query: str
    items: list[StorefrontProductSearchResult]
    total_items: int


class ManagerProductSearchResult(BaseModel):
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
    image_variants: ProductImageVariantMap | None = None
    created_at: str | None = None
    updated_at: str | None = None


class ManagerProductSearchPage(BaseModel):
    items: list[ManagerProductSearchResult]
    page: int
    page_size: int
    total_items: int
    total_pages: int
    has_previous_page: bool
    has_next_page: bool
    search_term: str | None = None
