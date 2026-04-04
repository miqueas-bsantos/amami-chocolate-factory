# Research: Storefront And Admin Search

## Decision: Reorganize the current backend around routes, models, services, and repositories while implementing search as a dedicated clean slice

**Rationale**: The current backend mixes route handlers, business rules, request and response schemas, and direct SQLite access across `main.py`, `admin/routes.py`, `schemas.py`, and `database.py`. The same cleanup the user wants for search should apply to the current products, orders, homepage, cart, checkout, and admin endpoints. Reorganizing the backend around dedicated route modules, grouped models, services, and repositories makes the existing code easier to maintain and gives the new search feature a consistent home. This satisfies the user's requirement for clean, layered design and clearer backend organization without requiring a full rewrite of every internal detail at once.

**Alternatives considered**:
- Add ad hoc SQL filtering directly inside `main.py` and `admin/routes.py`: rejected because query normalization, empty-query behavior, pagination reset rules, and the existing mixed responsibilities would all get worse.
- Refactor the entire backend into clean layers before adding search: rejected because it is disproportionate to the feature and too risky for the current codebase.
- Introduce a generic shared utility module only: rejected because the user explicitly asked for clearer architecture boundaries including routes, models, services, and repositories.
- Reorganize only the search module and leave the rest of the backend as-is: rejected because it would preserve the current inconsistency where products, orders, checkout, and admin endpoints still live in mixed files.

## Decision: Use a dedicated public product-search endpoint plus optional `search` query parameters on existing admin list endpoints

**Rationale**: Storefront search is a different use case from admin list filtering. A dedicated `GET /api/products/search` endpoint cleanly models customer product discovery and can return a compact result payload optimized for the search-results view. Admin flows are already list-based and paginated, so extending `GET /api/admin/products` and `GET /api/admin/orders` with an optional `search` parameter avoids route sprawl and preserves their existing pagination contracts.

**Alternatives considered**:
- Reuse the existing `/api/products` listing endpoint for storefront search: rejected because it mixes catalog browsing with targeted search and complicates caching semantics.
- Create separate `/api/admin/products/search` and `/api/admin/orders/search` routes: rejected because the existing admin list routes already own pagination and empty-state behavior.
- Filter entirely on the client after loading current pages: rejected because it would miss off-page matches and fail the requirement that admin search work across the full dataset.

## Decision: Navigate storefront header submissions to a dedicated `/search?q=...` route

**Rationale**: The current header is reused across storefront pages. A dedicated search-results route allows the header search bar to behave consistently from anywhere, supports deep-linking and refresh, and gives customers a focused results layout without overloading the homepage sections. It is also more accessible than a purely transient dropdown because the results have a stable page title, landmarks, and shareable URL.

**Alternatives considered**:
- Render inline dropdown results only under the header: rejected because it is harder to make comprehensive, keyboard-friendly, and persistent across route changes.
- Replace homepage content in place when a search is submitted: rejected because it complicates the existing infinite-scroll homepage state.
- Add a full advanced search page with filters: rejected because the spec only asks for keyword search.

## Decision: Centralize query normalization with trim, case-folding, and accent folding in a domain service

**Rationale**: The spec requires consistent behavior for surrounding whitespace and uppercase/lowercase, and the edge cases call out accent differences. SQLite `LIKE` can handle case-insensitive matching with normalization, but accent-insensitive matching is inconsistent without extra work. A domain normalization service can trim whitespace, collapse repeated internal spaces, lowercase text, and remove diacritics using Unicode decomposition before repository matching. This gives consistent results across products and orders without external infrastructure.

**Alternatives considered**:
- Use raw SQLite `LIKE` over original columns only: rejected because accent behavior would be inconsistent and matching rules would vary by field.
- Add SQLite FTS tables with custom tokenization: rejected because the current data size does not justify the complexity.
- Normalize only the query and not stored values: rejected because accent-insensitive behavior requires both sides to be comparable under the same rules.

## Decision: Perform admin filtering on the server and reset search results to page 1 on every new query

**Rationale**: The spec explicitly requires that applying a new search term in a paginated admin list resets the visible results to a valid starting page. The simplest reliable approach is to treat search as part of the backend query contract and reset the UI's `page` state to 1 whenever the normalized query changes. The backend remains authoritative for total counts, empty states, and pagination boundaries.

**Alternatives considered**:
- Keep the current page when the query changes: rejected because it can strand the user on an out-of-range page.
- Attempt to recover invalid pages after the backend responds: rejected because it creates extra round-trips and flicker.
- Cache all admin records client-side and paginate in memory: rejected because it weakens API authority and scales poorly.

## Decision: Avoid schema changes unless lightweight helper indexes are proven necessary during implementation

**Rationale**: The searchable fields already exist in `products` and `orders`, and the current dataset is small. Search can be implemented over existing tables with repository-level normalization and filtering. This keeps the feature incremental and avoids speculative migration work. If profiling later shows clear need, helper indexes on frequently queried exact-match fields can be added, but they are not part of the baseline design.

**Alternatives considered**:
- Add new normalized shadow columns immediately: rejected because they duplicate existing data and complicate writes.
- Add a dedicated search table or service: rejected because it violates the constitution's simplicity bias for the current scope.
- Prematurely optimize with indexes for `%term%` queries: rejected because SQLite cannot meaningfully use standard indexes for all substring-search cases in this design.
