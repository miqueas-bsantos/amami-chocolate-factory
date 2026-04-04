import sqlite3

from fastapi import APIRouter, Depends, Query

from ...database import get_connection
from ..models.homepage import HomepagePayload
from ..services.homepage_service import build_homepage_payload


router = APIRouter()


@router.get("/api/homepage", response_model=HomepagePayload)
def get_homepage(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=4, ge=1, le=8),
    connection: sqlite3.Connection = Depends(get_connection),
) -> HomepagePayload:
    return build_homepage_payload(connection, page, page_size)
