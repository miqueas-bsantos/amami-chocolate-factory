from typing import Literal

from pydantic import BaseModel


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
    customer_name: str | None = None
    customer_email: str | None = None
    customer_phone: str | None = None


class ManagerOrdersPageResponse(BaseModel):
    items: list[ManagerOrderSummaryResponse]
    page: int
    page_size: int
    total_items: int
    total_pages: int
    has_previous_page: bool
    has_next_page: bool
    search_term: str | None = None


class ManagerOrderDetailResponse(ManagerOrderSummaryResponse):
    customer_name: str
    customer_email: str
    customer_phone: str | None = None
    items: list[ManagerOrderItemResponse]


class ManagerOrderStatusUpdateRequest(BaseModel):
    status: Literal["pending", "sold", "canceled"]
