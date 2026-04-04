# Research: Manager Dashboard And Admin Workflows

## Decision: Make `/admin/orders` the canonical post-login and default admin destination

**Rationale**: The spec makes order handling the highest-priority manager workflow. Redirecting successful sign-ins, authenticated visits to `/admin/login`, and bare `/admin` navigation to `/admin/orders` keeps the first protected experience aligned with that priority and removes the current ambiguity around a generic admin home page.

**Alternatives considered**:
- Keep the existing `/admin` landing page and require a second click to reach orders: rejected because it adds friction to the primary manager task.
- Redirect to `/admin/products`: rejected because catalog editing is secondary to order handling in the spec.
- Preserve multiple possible post-login destinations: rejected because the requested behavior is explicit and a single default is simpler.

## Decision: Use a persistent manager shell with a left sidebar and nested admin routes

**Rationale**: The existing frontend already has an `AdminLayout` and protected route guard. Converting that layout into a manager shell with nested routes for Orders and Products keeps navigation state consistent, avoids re-rendering the auth shell between manager pages, and provides a clean place for active-section styling and shared controls.

**Alternatives considered**:
- Build each manager page as a standalone top-level route with duplicated navigation: rejected because it repeats layout code and makes active navigation state harder to maintain.
- Use a top navigation bar only: rejected because the spec explicitly requires a left sidebar.
- Keep a placeholder admin home plus links out to manager pages: rejected because it conflicts with the direct redirect requirement.

## Decision: Keep all manager list tables on server-driven pagination with a fixed page size of 20

**Rationale**: The backend already exposes paginated product reads, and a fixed server-side page size of 20 makes the pagination rule enforceable across products and orders without pushing large datasets to the client. It also gives the UI a consistent contract for tables, empty states, and page navigation.

**Alternatives considered**:
- Client-side pagination over a full dataset: rejected because it scales worse and weakens the requirement that every list table behave consistently at the data-source level.
- User-selectable page sizes: rejected because the spec requires 20 items per page, not configurable pagination.
- Infinite scrolling in admin tables: rejected because managers need predictable row counts and page navigation for operational workflows.

## Decision: Support multiple product images with a dedicated `product_images` table and file-backed uploads

**Rationale**: The existing `products.image_url` field supports only a single image. A dedicated `product_images` table with one-to-many product relationships allows multiple uploaded images, explicit ordering, and a primary-image flag while keeping SQLite responsible only for metadata. Storing files on disk for app-managed uploads fits local development and avoids introducing external media infrastructure during this feature.

**Alternatives considered**:
- Reuse a single `image_url` field and overwrite it: rejected because the feature explicitly asks for image uploads in plural.
- Store binary image blobs directly in SQLite: rejected because it unnecessarily inflates the database and complicates delivery.
- Add external object storage now: rejected because it is extra infrastructure not required by the current scope.

## Decision: Normalize manager-visible order lifecycle values to `pending`, `sold`, and `canceled`

**Rationale**: The current checkout flow writes `confirmed`, which does not match the statuses required by the spec. Normalizing manager-visible statuses to exactly `pending`, `sold`, and `canceled`, and updating new checkout-created orders to start as `pending`, gives the admin interface a consistent lifecycle and avoids mixed terminology in filters, tables, and reports.

**Alternatives considered**:
- Keep `confirmed` as a fourth internal status: rejected because it would create a mismatch between stored values and the manager workflow.
- Treat `confirmed` as an alias of `sold`: rejected because a new checkout order should not be considered sold before fulfillment is finalized.
- Introduce a more complex fulfillment lifecycle: rejected because it exceeds the requested scope.

## Decision: Build the sales summary from SQLite aggregate queries and render it with a lightweight chart component

**Rationale**: The sales summary needs only daily values over a bounded range, so a backend aggregate query can return a small, predictable dataset with zero-filled days for chart continuity. Rendering that data with a lightweight SVG or canvas component inside the existing MUI-based UI meets the reporting need without bringing in a large charting dependency.

**Alternatives considered**:
- Return raw orders and aggregate on the client: rejected because it expands payload size and duplicates business logic in the frontend.
- Introduce a reporting service or analytics database: rejected because it is unnecessary for a 30-day manager dashboard.
- Add a full charting library immediately: rejected because the project constitution favors minimal dependencies unless the simpler option proves insufficient.

## Decision: Model product promotions as product-owned promotional metadata instead of reusing homepage promotion banners

**Rationale**: The existing `promotions` table powers storefront marketing banners and targets slugs, not product-specific manager editing. Product-owned promotional metadata keeps manager product editing self-contained and avoids coupling admin product maintenance to homepage banner placement.

**Alternatives considered**:
- Reuse the existing homepage `promotions` table for product promos: rejected because its structure describes marketing cards, not editable product sale state.
- Defer promotion editing entirely: rejected because the feature explicitly includes promo updates in Manager Products.
- Create a separate promotion management page now: rejected because the requested workflow is part of product management, not a standalone admin module.