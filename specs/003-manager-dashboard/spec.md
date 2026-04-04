# Feature Specification: Manager Dashboard And Admin Workflows

**Feature Branch**: `[003-manager-dashboard]`  
**Created**: 2026-04-04  
**Status**: Draft  
**Input**: User description: "After admin login, redirect the admin user to the Manager Orders page, provide a left sidebar for manager navigation, paginate all list tables to 20 items per page, support product management tasks, support order management tasks, and show a sales summary graph for the last 30 days with date-range filtering."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Start work from the orders workspace (Priority: P1)

As an authenticated admin, I want to land directly on the manager orders workspace after signing in so that I can immediately review active orders and take action without extra navigation.

**Why this priority**: Order processing is the most time-sensitive admin workflow, so the first post-login experience must take staff directly to the highest-value operational screen.

**Independent Test**: Can be fully tested by signing in as an admin, confirming the first protected screen is the manager orders page, and verifying the left sidebar allows movement between the available manager sections.

**Acceptance Scenarios**:

1. **Given** an admin user signs in successfully, **When** the protected admin area loads, **Then** the system redirects them to the manager orders page as the default landing screen.
2. **Given** an authenticated admin is inside the manager area, **When** they view the page shell, **Then** they see a left sidebar with navigation options for Manager Orders and Manager Products.
3. **Given** an authenticated admin is viewing a manager page, **When** they select a destination from the left sidebar, **Then** the system opens that manager section and indicates the current section clearly.

---

### User Story 2 - Manage the product catalog (Priority: P2)

As an admin, I want to register products, upload product images, update product details, update promotions, and browse the product list so that the storefront catalog stays accurate and marketable.

**Why this priority**: Product maintenance directly affects what customers can buy and how products are presented, making it the next most valuable admin workflow after order handling.

**Independent Test**: Can be fully tested by opening Manager Products, creating a product, attaching images, changing product details and promotional information, and verifying the updated item appears in the paginated product list.

**Acceptance Scenarios**:

1. **Given** an authenticated admin opens Manager Products, **When** they choose to register a product and provide the required information, **Then** the new product is added to the product list.
2. **Given** an existing product is listed, **When** an admin updates its details, images, or promotional information, **Then** the product reflects the latest saved information in the manager interface.
3. **Given** there are more than 20 products, **When** an admin browses the product list, **Then** the list is split into pages containing 20 items each with controls to move between pages.

---

### User Story 3 - Review orders and sales trends (Priority: P3)

As an admin, I want to review orders in a table, update order status, inspect order details, and view recent sales trends so that I can manage fulfillment and understand recent business performance from one workspace.

**Why this priority**: This consolidates daily order operations with lightweight reporting, allowing admins to resolve issues and monitor business outcomes without leaving the admin area.

**Independent Test**: Can be fully tested by opening Manager Orders, filtering through paginated order records, changing an order status, opening order details, and viewing a sales summary for the last 30 days plus a custom date range.

**Acceptance Scenarios**:

1. **Given** an authenticated admin opens Manager Orders, **When** orders are available, **Then** the system displays an overview table with each order's cart summary, order identifier, sale date, current status, and client notes.
2. **Given** an order is listed in Manager Orders, **When** an admin changes its status, **Then** the system updates the order to one of the allowed manager statuses: canceled, pending, or sold.
3. **Given** there are more than 20 orders, **When** an admin browses the order overview table, **Then** the list is split into pages containing 20 items each with controls to move between pages.
4. **Given** an admin is on the manager orders page, **When** they open the sales summary area, **Then** they see a line graph showing daily sales activity and canceled sales for the last 30 days by default.
5. **Given** an admin changes the reporting date range, **When** the filter is applied, **Then** the sales summary updates to reflect the selected period.

### Edge Cases

- If an admin signs in while already authorized to view manager pages, the system should still route them to the manager orders page without showing a blank or intermediate page.
- If a product or order list contains fewer than 20 items, the system should show a single page without misleading extra pagination controls.
- If a list contains no matching items for the current page or date range, the system should show an empty-state message instead of an empty or broken table.
- If an admin attempts to save a product update without the required product information, the system should prevent completion and explain what needs correction.
- If an admin tries to apply an unsupported order status, the system should reject the change and preserve the last valid status.
- If there is no sales activity in the selected date range, the sales summary should still render a meaningful zero-state view rather than failing to load.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST redirect an authenticated admin user to the Manager Orders page immediately after successful login.
- **FR-002**: The manager area MUST present a left sidebar that remains available across manager pages.
- **FR-003**: The left sidebar MUST provide navigation options for Manager Orders and Manager Products.
- **FR-004**: The manager area MUST clearly indicate which sidebar destination is currently active.
- **FR-005**: The Manager Products page MUST allow an admin to register a new product.
- **FR-006**: The Manager Products page MUST allow an admin to upload one or more images for a product.
- **FR-007**: The Manager Products page MUST allow an admin to update existing product details.
- **FR-008**: The Manager Products page MUST allow an admin to update product promotional information.
- **FR-009**: The Manager Products page MUST display a browsable list of products.
- **FR-010**: The Manager Orders page MUST display an overview table of orders.
- **FR-011**: Each order overview entry MUST expose the order identifier, sale date, cart summary, client notes, and current order status.
- **FR-012**: The Manager Orders page MUST allow an admin to update an order status only to canceled, pending, or sold.
- **FR-013**: The Manager Orders page MUST allow an admin to open the details of an individual order from the overview table.
- **FR-014**: Every list-style manager table MUST paginate results in sets of 20 items per page.
- **FR-015**: Pagination controls MUST allow admins to move between result pages whenever more than 20 items exist.
- **FR-016**: The manager orders workspace MUST include a sales summary area showing daily sales activity for the most recent 30-day period by default.
- **FR-017**: The sales summary MUST distinguish canceled sales from other sales activity within the displayed period.
- **FR-018**: The sales summary MUST allow the admin to apply a custom date-range filter.
- **FR-019**: When a custom date range is applied, the sales summary MUST refresh to show only data from that selected period.
- **FR-020**: The manager interface MUST provide a clear empty state when a product list, order list, or sales summary has no data to display.

### Key Entities *(include if feature involves data)*

- **Manager Workspace**: The protected admin operating area that includes the default landing page, left sidebar navigation, and access to products and orders workflows.
- **Product Record**: A sellable catalog item with core details, associated images, and promotional information maintained by admins.
- **Order Record**: A customer purchase entry containing an identifier, sale date, cart contents, client notes, and a manager-controlled status.
- **Sales Summary**: A date-bounded view of daily sales activity that highlights both completed sales and canceled sales over time.
- **Paged List View**: A structured table view that groups products or orders into 20-item result pages and supports page navigation.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% of successful admin sign-ins land on the Manager Orders page in acceptance testing.
- **SC-002**: At least 90% of admins in usability testing can navigate from the default manager landing page to either Manager Products or Manager Orders within 10 seconds using the sidebar alone.
- **SC-003**: At least 95% of tested product maintenance tasks that include product creation or product updates are completed successfully on the first attempt by trained admins.
- **SC-004**: At least 95% of tested order status updates are completed successfully without the admin needing to reload the manager page.
- **SC-005**: 100% of manager list views with more than 20 records display page sizes of exactly 20 items in acceptance testing.
- **SC-006**: At least 90% of admins in usability testing can identify daily sales activity and canceled sales for the default 30-day period and then apply a custom date range without assistance.

## Assumptions

- The existing admin authentication flow and protected routing remain in place and are extended by this feature rather than replaced.
- "Pendent" in the request is interpreted as the standard order state "pending."
- Product registration, editing, image association, and promotion editing apply only to the admin manager interface and do not change customer-facing purchasing rules in this feature.
- The sales summary covers historical sales data already available to the business and does not introduce new accounting or export workflows.
- This feature includes the manager pages, navigation, pagination, and reporting described above, but not broader inventory, customer management, or finance back-office functions.
