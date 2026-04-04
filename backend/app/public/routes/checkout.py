import sqlite3

from fastapi import APIRouter, Depends

from ...database import get_connection
from ..models.checkout import CheckoutRequest, CheckoutResponse
from ..services.checkout_service import checkout_order


router = APIRouter()


@router.post("/api/checkout", response_model=CheckoutResponse)
def checkout_order_route(
    payload: CheckoutRequest,
    connection: sqlite3.Connection = Depends(get_connection),
) -> CheckoutResponse:
    return checkout_order(connection, payload)
