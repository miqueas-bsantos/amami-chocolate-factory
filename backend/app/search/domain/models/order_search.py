from typing import Literal

from pydantic import BaseModel


class ManagerOrderSearchResult(BaseModel):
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


class ManagerOrderSearchPage(BaseModel):
    items: list[ManagerOrderSearchResult]
    page: int
    page_size: int
    total_items: int
    total_pages: int
    has_previous_page: bool
    has_next_page: bool
    search_term: str | None = None
