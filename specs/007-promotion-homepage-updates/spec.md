# Feature Specification: Promotion and Homepage Sections Refresh

**Feature Branch**: `[007-promotion-homepage-updates]`  
**Created**: 2026-04-08  
**Status**: Draft  
**Input**: User description: "New menu to manage Promotion with create/inactivate/delete constraints, hero-product action management, homepage section redesign (Best Sellers, Celebration Favourites, More Products), card style normalization, and removal of Afternoon Indulgence"

## User Scenarios & Testing *(mandatory)*

<!--
  IMPORTANT: User stories should be PRIORITIZED as user journeys ordered by importance.
  Each user story/journey must be INDEPENDENTLY TESTABLE - meaning if you implement just ONE of them,
  you should still have a viable MVP (Minimum Viable Product) that delivers value.
  
  Assign priorities (P1, P2, P3, etc.) to each story, where P1 is the most critical.
  Think of each story as a standalone slice of functionality that can be:
  - Developed independently
  - Tested independently
  - Deployed independently
  - Demonstrated to users independently
-->

### User Story 1 - Manage Promotions in Admin Navigation (Priority: P1)

As a manager, I can open a Promotion area from the admin side navigation and create, inactivate, or delete promotions so I can maintain active campaigns without needing engineering support.

**Why this priority**: Promotion lifecycle management is a direct business-control capability and unlocks immediate operational value for campaign management.

**Independent Test**: Can be fully tested by signing in as a manager, opening the Promotion menu, creating a promotion, inactivating it, and attempting deletion under allowed and blocked conditions.

**Acceptance Scenarios**:

1. **Given** a manager is in the admin area, **When** they view the side navigation, **Then** a Promotion menu option is visible and opens promotion management.
2. **Given** a promotion with no linked products, **When** the manager deletes it, **Then** the promotion is removed and no longer available for assignment.
3. **Given** a promotion linked to one or more products, **When** the manager attempts deletion, **Then** deletion is blocked with a clear reason and the promotion remains unchanged.
4. **Given** an active promotion, **When** the manager inactivates it, **Then** it is marked inactive and excluded from active promotion behavior.

---

### User Story 2 - Control Single Hero Product (Priority: P2)

As a manager, I can set a product as the hero product directly from the product table actions so storefront emphasis stays intentional and there is only one active hero at a time.

**Why this priority**: Hero visibility has strong merchandising impact and needs a fast admin workflow to avoid conflicting highlights.

**Independent Test**: Can be fully tested by selecting a product as hero from the product table, then selecting another product and verifying exclusivity behavior.

**Acceptance Scenarios**:

1. **Given** the manager is on the product list, **When** they open row actions, **Then** an action to set that row as hero product is available.
2. **Given** one product is already marked as hero, **When** a different product is set as hero, **Then** the new product becomes hero and the previously active hero is automatically disabled.
3. **Given** a manager sets a product as hero, **When** they revisit the product list, **Then** hero status reflects the latest single active hero assignment.

---

### User Story 3 - See Reorganized Storefront Product Sections (Priority: P3)

As a shopper, I see products grouped into Best Sellers, Celebration Favourites, and More Products so I can quickly discover popular items and curated picks.

**Why this priority**: Section organization improves discovery quality and supports business goals for surfacing high-performing and curated products.

**Independent Test**: Can be fully tested by viewing the homepage with known product/order data and validating section membership, section removals, and card style consistency.

**Acceptance Scenarios**:

1. **Given** purchase history exists, **When** a shopper loads the homepage, **Then** Best Sellers shows products ordered by highest purchase frequency.
2. **Given** products marked as featured exist, **When** a shopper loads the homepage, **Then** Celebration Favourites shows those featured products.
3. **Given** products not included in Best Sellers or Celebration Favourites, **When** a shopper loads the homepage, **Then** those products appear in More Products.
4. **Given** the homepage is rendered, **When** a shopper views cards in Celebration Favourites, Best Sellers, and More Products, **Then** each card uses the same standard card style.
5. **Given** the homepage is rendered, **When** a shopper views sections, **Then** Featured Product and Afternoon Indulgence sections are not shown.
6. **Given** a shopper uses mobile or desktop widths, **When** navigation menus are displayed, **Then** menus remain usable via collapsed behavior and do not overlap content.

---

### Edge Cases

- A manager attempts to delete a promotion at the same time another manager links a product to it; the system must enforce deletion rules using current linkage state.
- No orders exist yet; Best Sellers should still render the section with an empty-state message or fallback behavior that keeps page layout stable.
- Two products have identical purchase frequency; ordering should be deterministic so section order does not flicker between page loads.
- A product qualifies for both Best Sellers and Celebration Favourites; section precedence must avoid duplicate display in multiple sections unless explicitly allowed.
- The current hero product is archived or unavailable; selecting a new hero must still succeed and clear outdated hero state.

## Requirements *(mandatory)*

<!--
  ACTION REQUIRED: The content in this section represents placeholders.
  Fill them out with the right functional requirements.
-->

### Functional Requirements

- **FR-001**: The admin side navigation MUST include a Promotion menu entry that opens promotion management.
- **FR-002**: Managers MUST be able to create a promotion with all required promotion fields captured and saved.
- **FR-003**: Managers MUST be able to mark an existing promotion as inactive.
- **FR-004**: Managers MUST be able to delete a promotion only when no product is currently related to that promotion.
- **FR-005**: If one or more products are related to a promotion, the system MUST block deletion and show a clear explanatory message.
- **FR-006**: The product table Actions column MUST include an option to set a product as the hero product.
- **FR-007**: When a product is set as hero, the system MUST ensure exactly one hero product is active by deactivating any previously active hero product.
- **FR-008**: The homepage MUST include a Best Sellers section populated by products sorted by highest purchase frequency derived from product-order history.
- **FR-009**: The homepage MUST include a Celebration Favourites section populated by products designated as featured.
- **FR-010**: The standalone Featured Product section MUST be removed from the homepage.
- **FR-011**: The Afternoon Indulgence section MUST be removed from the homepage.
- **FR-012**: The homepage MUST include a More Products section containing products not already assigned to higher-priority homepage sections.
- **FR-013**: Product cards in Celebration Favourites, Best Sellers, and More Products MUST use the standard card style class product-card--standard.
- **FR-014**: Menu behavior on desktop and mobile MUST remain responsive, including collapsed states that preserve access to menu options.
- **FR-015**: Homepage section population rules MUST prevent unintended duplicate product display across sections unless duplication is explicitly configured.

### Key Entities *(include if feature involves data)*

- **Promotion**: A manager-controlled campaign grouping with lifecycle state (active/inactive) and relationships to products.
- **Product**: Sellable catalog item that may carry featured and hero flags and can belong to zero or more promotional groupings.
- **Hero Assignment**: Single-active storefront emphasis designation identifying the currently highlighted product.
- **Order Item Purchase Summary**: Aggregated purchase-frequency view used to determine Best Sellers ranking.
- **Homepage Section Assignment**: Rule-based classification of products into Best Sellers, Celebration Favourites, and More Products.

## Success Criteria *(mandatory)*

<!--
  ACTION REQUIRED: Define measurable success criteria.
  These must be technology-agnostic and measurable.
-->

### Measurable Outcomes

- **SC-001**: 95% of promotion create/inactivate/delete attempts by managers complete successfully on first attempt when business rules allow the action.
- **SC-002**: 100% of blocked promotion deletions provide an explicit reason that a linked product relationship exists.
- **SC-003**: 100% of hero assignment updates result in exactly one active hero product visible after the action completes.
- **SC-004**: In acceptance testing with seeded order history, Best Sellers ordering matches expected purchase-frequency rank in at least 99% of validated cases.
- **SC-005**: Homepage section accuracy reaches 100% for sampled products: featured products appear in Celebration Favourites, unassigned products appear in More Products, and removed sections are absent.
- **SC-006**: On supported mobile and desktop viewport ranges, 100% of tested menu interactions remain accessible without overlap or hidden critical actions.

## Assumptions

- Promotion management is limited to authenticated manager/admin users already supported by the existing admin access model.
- Promotion create/inactivate/delete actions are performed from the admin interface only; bulk operations are out of scope.
- Best Sellers ranking is based on historical order-item counts from existing order/product relationships and excludes manual overrides.
- If section conflicts occur, section precedence is Best Sellers first, Celebration Favourites second, and More Products last to avoid duplication.
- Responsive behavior applies to existing site navigation/menu patterns on common mobile and desktop breakpoints already used by the storefront.
