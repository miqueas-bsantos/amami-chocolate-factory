from fastapi import APIRouter

from .cart import router as cart_router
from .checkout import router as checkout_router
from .health import router as health_router
from .homepage import router as homepage_router
from .products import router as products_router
from ...search.interface.routes.storefront_products import router as storefront_search_router


router = APIRouter()
router.include_router(health_router)
router.include_router(homepage_router)
router.include_router(storefront_search_router)
router.include_router(products_router)
router.include_router(cart_router)
router.include_router(checkout_router)


