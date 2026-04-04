from pydantic import BaseModel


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
