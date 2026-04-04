import unicodedata

from ..models.search_query import SearchQuery, SearchScope


def normalize_search_text(raw_text: str) -> str:
    collapsed = " ".join(raw_text.strip().split())
    if not collapsed:
        return ""
    decomposed = unicodedata.normalize("NFKD", collapsed.casefold())
    return "".join(character for character in decomposed if not unicodedata.combining(character))


def build_search_query(raw_text: str, scope: SearchScope) -> SearchQuery:
    return SearchQuery(raw_text=raw_text, normalized_text=normalize_search_text(raw_text), scope=scope)
