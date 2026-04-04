from fastapi import APIRouter, Depends

from ...auth.dependencies import require_admin_identity
from ..models.admin_identity import AdminIdentityResponse


router = APIRouter()


@router.get("/me", response_model=AdminIdentityResponse)
def get_admin_me(current_admin: AdminIdentityResponse = Depends(require_admin_identity)) -> AdminIdentityResponse:
    return current_admin
