from pydantic import BaseModel, Field


class ProductImageVariant(BaseModel):
    surface_key: str
    variant_key: str
    storage_path: str | None = None
    public_url: str
    width: int | None = None
    height: int | None = None
    quality_label: str | None = None


class ProductImageVariantMap(BaseModel):
    original: ProductImageVariant | None = None
    surfaces: dict[str, ProductImageVariant] = Field(default_factory=dict)
    fallback_url: str | None = None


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
    image_variants: ProductImageVariantMap | None = None
    accent_from: str
    accent_to: str
    inventory_count: int


class ProductDetail(ProductCard):
    description: str
