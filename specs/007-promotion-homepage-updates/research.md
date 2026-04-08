# Research: Promotion and Homepage Sections Refresh

## Decision: Manage promotions through dedicated admin promotion endpoints backed by the existing promotions table

**Rationale**: The database already includes a `promotions` table with campaign-oriented fields and an `is_active` lifecycle flag. Introducing dedicated admin promotion routes and service/repository logic keeps responsibilities clear, aligns with existing admin route patterns, and avoids overloading product-edit endpoints with promotion lifecycle behavior.

**Alternatives considered**:
- Store all promotion information only in product-level promo fields: rejected because the request requires managing promotions as first-class entities from a dedicated admin menu.
- Hardcode homepage banners without backend promotion lifecycle APIs: rejected because managers need create/inactivate/delete operations.

## Decision: Enforce constrained promotion deletion using product linkage checks at delete time

**Rationale**: The feature requires blocking deletion when a promotion is related to products. The most reliable behavior is to validate linkage at request time in backend service logic and return a clear domain error if any product is associated with the promotion. This avoids race-condition-prone client-only checks.

**Alternatives considered**:
- Hide delete buttons in UI when linked products appear: rejected because UI-only safeguards can be bypassed and are not sufficient for integrity.
- Soft-delete all promotions regardless of linkage: rejected because requirement explicitly permits delete only when no product is related.

## Decision: Implement single-hero exclusivity as an atomic backend update in manager product action flow

**Rationale**: `products.is_hero` already exists and current listing logic expects hero ordering. Enforcing single-hero behavior server-side through one transaction that sets target product hero=true and resets others hero=false guarantees consistency even with concurrent admin actions.

**Alternatives considered**:
- Toggle hero state only in frontend table state: rejected because concurrent sessions can produce conflicting hero flags.
- Allow multiple hero products and pick one in storefront: rejected because requirement mandates disabling other hero products.

## Decision: Compute Best Sellers using aggregated order_items joined with products and deterministic tie-breaking

**Rationale**: The requirement explicitly asks for grouping/counting from order data. A query based on `order_items.product_id` frequency joined to `products` reflects true purchase behavior and stays within existing SQLite capabilities. Deterministic secondary ordering (for example by product id or name) prevents UI flicker when counts tie.

**Alternatives considered**:
- Use `orders` only without `order_items`: rejected because orders do not directly encode per-product purchase frequency.
- Manual bestseller flags on products: rejected because requirement calls for data-derived ranking.

## Decision: Replace homepage section model with explicit rule-based composition and precedence

**Rationale**: Current homepage payload includes `featured_product` and paginated generic sections, including an "Afternoon Indulgence" title. The new behavior needs deterministic sections: Best Sellers, Celebration Favourites (`products.is_featured`), and More Products (remaining catalog). Defining section precedence at service level avoids duplicates and clarifies fallback behavior.

**Alternatives considered**:
- Keep existing paginated sections and only rename labels: rejected because section membership rules and section removals are changing, not only titles.
- Let frontend filter products into sections client-side: rejected because backend should provide authoritative business grouping and avoid overfetching.

## Decision: Standardize storefront product cards to the standard card class and remove non-required sections/components

**Rationale**: The feature requires all cards in Celebration Favourites, Best Sellers, and More Products to use `product-card--standard`, while removing Featured Product and Afternoon Indulgence sections. Applying this in shared card rendering logic ensures consistency across homepage sections.

**Alternatives considered**:
- Keep mixed card emphasis logic (`hero`, `wide`, `standard`) and only tweak CSS: rejected because requirement explicitly mandates standard class for all section cards.
- Keep Featured Product component alongside Celebration Favourites: rejected because request requires removing Featured Product section.

## Decision: Keep responsive menu behavior within existing CSS/MUI patterns using collapse-friendly breakpoints

**Rationale**: The storefront header already changes layout under narrower widths and admin uses MUI layout primitives. Extending those existing patterns (rather than introducing a new menu framework) meets the requirement for responsive, collapsible menus with minimal architectural disruption.

**Alternatives considered**:
- Add a new third-party responsive navigation library: rejected due to unnecessary dependency and complexity.
- Defer responsiveness to a future task: rejected because responsive menu behavior is part of the current feature scope.
