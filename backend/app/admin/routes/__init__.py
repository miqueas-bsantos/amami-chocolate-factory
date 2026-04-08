from fastapi import APIRouter

from .identity import router as identity_router
from .orders import router as orders_router
from .promotions import router as promotions_router
from .products import router as products_router
from .sales_summary import router as sales_summary_router


router = APIRouter(prefix="/api/admin", tags=["admin"])
router.include_router(identity_router)
router.include_router(orders_router)
router.include_router(promotions_router)
router.include_router(products_router)
router.include_router(sales_summary_router)

