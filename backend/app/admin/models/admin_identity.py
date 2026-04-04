from pydantic import BaseModel


class AdminIdentityResponse(BaseModel):
    subject: str
    email: str | None = None
    display_name: str
    groups: list[str]
    is_admin: bool = True
