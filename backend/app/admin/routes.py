from fastapi import APIRouter, Depends

from ..auth.dependencies import require_admin_identity
from ..schemas import AdminIdentityResponse


router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/me", response_model=AdminIdentityResponse)
def get_admin_me(current_admin: AdminIdentityResponse = Depends(require_admin_identity)) -> AdminIdentityResponse:
    return current_admin