from __future__ import annotations

from datetime import date, timedelta

from fastapi import HTTPException, status

from ..repositories.manager_order_repository import fetch_sales_summary


def get_sales_summary_payload(connection, *, start_date: date | None, end_date: date | None) -> dict[str, object]:
    resolved_end = end_date or date.today()
    resolved_start = start_date or (resolved_end - timedelta(days=29))
    if resolved_start > resolved_end:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Start date must be on or before end date.")
    return fetch_sales_summary(connection, resolved_start, resolved_end)
