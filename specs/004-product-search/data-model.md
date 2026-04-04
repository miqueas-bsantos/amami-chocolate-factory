# Data Model: Storefront And Admin Search

## SearchQuery

- **Purpose**: Represents a user-entered search term after normalization rules are applied.
- **Fields**:
  - `rawText`: Original text entered by the user.
  - `normalizedText`: Trimmed, lowercase, accent-folded, whitespace-collapsed value used for matching.
  - `isEmpty`: Derived boolean indicating whether the normalized query is blank.
  - `scope`: One of `storefront-products`, `manager-products`, or `manager-orders`.
- **Validation rules**:
  - Leading and trailing whitespace must be removed before evaluation.
  - Matching must be case-insensitive.
  - Accent folding must produce the same comparison behavior for both query text and candidate field text.
  - An empty normalized query must not trigger a storefront search request and must restore the unfiltered admin state.

## StorefrontProductSearchResult

- **Purpose**: Represents a product shown on the customer-facing search results page.
- **Fields**:
  - `id`
  - `slug`
  - `name`
  - `category`
  - `collection`
  - `tagline`
  - `priceCents`
  - `priceLabel`
  - `imageUrl`
  - `accentFrom`
  - `accentTo`
  - `inventoryCount`
  - `matchSummary`: Optional short explanation of which fields matched, used only if the UI needs it later.
- **Validation rules**:
  - Every result must include enough identifying information for customers to recognize the product before opening it.
  - `slug` must map to a valid product detail route.

## StorefrontProductSearchResponse

- **Purpose**: Represents the public API response for a storefront product search.
- **Fields**:
  - `query`: Original query text echoed back by the API.
  - `normalizedQuery`: Normalized query value used during matching.
  - `items`: Ordered list of `StorefrontProductSearchResult`.
  - `totalItems`: Count of all matching products returned by the query.
- **Validation rules**:
  - `items` must be empty when no products match.
  - `totalItems` must equal `items.length` for the initial implementation because the public search response is not paginated.

## ManagerProductSearchResult

- **Purpose**: Represents a product row in the Manager Products workspace when filtered by search.
- **Fields**:
  - `id`
  - `slug`
  - `name`
  - `category`
  - `collection`
  - `tagline`
  - `description`
  - `priceCents`
  - `inventoryCount`
  - `primaryImageUrl`
  - `promo`
  - `createdAt`
  - `updatedAt`
- **Validation rules**:
  - Matching must support at least `name`, `slug`, `collection`, and `category`.
  - Result ordering should remain stable and consistent with the existing manager product list ordering unless a later ranking rule is introduced.

## ManagerProductSearchPage

- **Purpose**: Represents a paginated manager-products response with an active search context.
- **Fields**:
  - `items`: List of `ManagerProductSearchResult`.
  - `page`: 1-based current page.
  - `pageSize`
  - `totalItems`
  - `totalPages`
  - `hasPreviousPage`
  - `hasNextPage`
  - `searchTerm`: The raw or normalized active search term echoed for debugging and UI traceability.
- **Validation rules**:
  - `page` must reset to 1 whenever the active normalized search term changes.
  - `items.length` must be less than or equal to the fixed manager page size.
  - Clearing `searchTerm` must return the unfiltered product list contract.

## ManagerOrderSearchResult

- **Purpose**: Represents an order row in the Manager Orders workspace when filtered by search.
- **Fields**:
  - `id`
  - `orderNumber`
  - `createdAt`
  - `status`
  - `subtotalCents`
  - `cartItemCount`
  - `customerName`
  - `customerEmail`
  - `customerPhone`
  - `clientNotes`
- **Validation rules**:
  - Matching must support at least `orderNumber`, `customerName`, `customerEmail`, and `customerPhone`.
  - `status` remains one of `pending`, `sold`, or `canceled` and is not changed by search.

## ManagerOrderSearchPage

- **Purpose**: Represents a paginated manager-orders response with an active search context.
- **Fields**:
  - `items`: List of `ManagerOrderSearchResult`.
  - `page`: 1-based current page.
  - `pageSize`
  - `totalItems`
  - `totalPages`
  - `hasPreviousPage`
  - `hasNextPage`
  - `searchTerm`
- **Validation rules**:
  - `page` must reset to 1 whenever the active normalized search term changes.
  - Clearing `searchTerm` must return the unfiltered order list contract.

## SearchViewState

- **Purpose**: Represents the frontend state machine for storefront and admin search surfaces.
- **Fields**:
  - `query`
  - `status`: One of `idle`, `loading`, `results`, `empty`, or `error`.
  - `items`: Current visible result set.
  - `page`: Current page for admin contexts.
  - `errorMessage`: Optional error text.
- **Validation rules**:
  - `loading` and `empty` must never be shown simultaneously.
  - `idle` is valid only when no active search has been submitted in storefront mode or when the admin query is blank.
  - `empty` requires a non-empty normalized query and zero matching results.
- **State transitions**:
  - `idle -> loading -> results`
  - `idle -> loading -> empty`
  - `idle -> loading -> error`
  - `results -> loading` when the query changes
  - `results -> idle` when an admin query is cleared
  - `empty -> idle` when an admin query is cleared
