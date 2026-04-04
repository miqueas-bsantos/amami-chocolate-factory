from dataclasses import dataclass
from typing import Literal


SearchScope = Literal["storefront-products", "manager-products", "manager-orders"]


@dataclass(frozen=True)
class SearchQuery:
    raw_text: str
    normalized_text: str
    scope: SearchScope

    @property
    def is_empty(self) -> bool:
        return not self.normalized_text
