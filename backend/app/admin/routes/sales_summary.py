from __future__ import annotations

import sqlite3
from datetime import date

from fastapi import APIRouter, Depends, Query

from ...auth.dependencies import require_admin_identity
from ...database import get_connection
from ..models.admin_identity import AdminIdentityResponse
from ..models.sales_summary import ManagerSalesSummaryResponse
from ..services.sales_summary_service import get_sales_summary_payload


router = APIRouter()


@router.get("/sales-summary", response_model=ManagerSalesSummaryResponse)
def manager_sales_summary_route(
    start_date: date | None = Query(default=None),
    end_date: date | None = Query(default=None),
    connection: sqlite3.Connection = Depends(get_connection),
    _: AdminIdentityResponse = Depends(require_admin_identity),
) -> ManagerSalesSummaryResponse:
    return ManagerSalesSummaryResponse(**get_sales_summary_payload(connection, start_date=start_date, end_date=end_date))
