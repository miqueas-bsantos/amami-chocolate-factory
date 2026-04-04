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
