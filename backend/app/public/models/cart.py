from pydantic import BaseModel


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
