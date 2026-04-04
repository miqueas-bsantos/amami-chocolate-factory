from pydantic import BaseModel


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
