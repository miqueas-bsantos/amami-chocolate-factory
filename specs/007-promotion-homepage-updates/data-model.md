# Data Model: Promotion and Homepage Sections Refresh

## Promotion

- **Purpose**: Manager-controlled campaign entity configured from the admin Promotion menu.
- **Fields**:
  - `id`
  - `title`
  - `eyebrow`
  - `description`
  - `ctaLabel`
  - `targetSlug`
  - `accentFrom`
  - `accentTo`
  - `isActive`
  - `createdAt` (if tracked)
  - `updatedAt` (if tracked)
- **Validation rules**:
  - Text fields are required and non-empty when creating a promotion.
  - `targetSlug` must reference an existing product slug or valid navigation target.
  - `isActive` defaults to `true` on creation unless explicitly set otherwise.

## PromotionProductLink

- **Purpose**: Represents product relationships that determine whether a promotion can be deleted.
- **Fields**:
  - `promotionId`
  - `productId`
  - `linkedAt` (if tracked)
- **Validation rules**:
  - A promotion can be deleted only when no rows exist for its `promotionId`.
  - Deletion checks must use current persisted linkage state, not cached UI state.

## Product

- **Purpose**: Existing catalog record extended by hero-action behavior and section assignment rules.
- **Fields used by this feature**:
  - `id`
  - `slug`
  - `name`
  - `isFeatured`
  - `isHero`
  - `inventoryCount`
  - `priceCents`
- **Validation rules**:
  - At most one product may have `isHero = true` after any hero-assignment action.
  - Featured flag controls inclusion in Celebration Favourites.

## HeroAssignmentState

- **Purpose**: Operational state enforcing the single active hero product invariant.
- **Fields**:
  - `activeHeroProductId` (nullable)
  - `updatedByAdminId`
  - `updatedAt`
- **Validation rules**:
  - Setting a new hero product must clear `isHero` from all other products in the same transaction.
  - If target product does not exist, no hero-state mutation occurs.

## OrderItemPurchaseAggregate

- **Purpose**: Derived aggregate used to compute Best Sellers ordering.
- **Fields**:
  - `productId`
  - `purchaseCount`
  - `lastPurchasedAt` (optional for tie-break/analytics)
- **Validation rules**:
  - Aggregate is computed from `order_items` grouped by `product_id`, joined to `products`.
  - Sorting is by `purchaseCount DESC` with deterministic tie-breaker.

## HomepageSectionAssignment

- **Purpose**: Derived classification indicating which homepage section a product appears in.
- **Fields**:
  - `productId`
  - `sectionKey` (`best-sellers`, `celebration-favourites`, `more-products`)
  - `rank`
- **Validation rules**:
  - Section precedence: Best Sellers > Celebration Favourites > More Products.
  - A product is assigned to at most one section unless duplication is explicitly enabled.
  - Products excluded from top-priority sections must fall through to More Products when eligible.

## State Transitions

- Promotion lifecycle:
  - `active -> inactive`
  - `inactive -> active` (if reactivation is allowed in same endpoint family)
  - `active|inactive -> deleted` only when `PromotionProductLink` count is zero
- Hero lifecycle:
  - `none-active -> one-active`
  - `one-active -> different-one-active` via atomic reassignment

## Relationships

- One `Promotion` can relate to many `Product` records through `PromotionProductLink`.
- One `Product` can belong to zero or more promotions.
- One `Product` may be the current hero; at system level, only one hero is active at a time.
- One `OrderItemPurchaseAggregate` row maps to one `Product` and drives Best Sellers placement.
- One `HomepageSectionAssignment` row maps one product into one rendered homepage section.
