# Quickstart: Storefront And Admin Search

## 1. Prerequisites

- Use the existing React frontend and FastAPI backend workspace layout.
- Ensure the backend database is seeded so product and order search can be exercised against representative data.
- Keep the existing admin Cognito setup in place for Manager Products and Manager Orders verification.
- Frontend verification commands require Node.js and npm in `PATH`.

## 2. Implement the backend search slice

- Reorganize the backend so new search code is not added to generic mixed-responsibility files, and use the same responsibility split for the current public and admin endpoints.
- Treat `backend/app/main.py` as wiring only: lifespan, middleware, static mounts, and router registration.
- Split the existing public endpoints into dedicated route modules under `backend/app/public/routes/`:
  - `health.py`
  - `homepage.py`
  - `products.py`
  - `cart.py`
  - `checkout.py`
- Split the existing admin endpoints into dedicated route modules under `backend/app/admin/routes/`:
  - `identity.py`
  - `products.py`
  - `orders.py`
  - `sales_summary.py`
- Move shared request and response models out of monolithic files into feature-oriented model folders under `backend/app/public/models/` and `backend/app/admin/models/`.
- Move existing business rules out of route handlers into feature services under `backend/app/public/services/` and `backend/app/admin/services/`.
- Move current SQLite operations out of broad shared files into feature repositories under `backend/app/public/repositories/` and `backend/app/admin/repositories/`.
- Add dedicated route modules for each search surface:
  - `backend/app/search/interface/routes/storefront_products.py`
  - `backend/app/search/interface/routes/admin_products.py`
  - `backend/app/search/interface/routes/admin_orders.py`
- Add model folders for the search domain instead of a single catch-all file:
  - `backend/app/search/domain/models/search_query.py`
  - `backend/app/search/domain/models/product_search.py`
  - `backend/app/search/domain/models/order_search.py`
- Put business rules in services:
  - domain normalization rules in `backend/app/search/domain/services/`
  - use-case orchestration in `backend/app/search/application/services/`
- Put all database operations behind repository interfaces and implementations:
  - repository contracts in `backend/app/search/application/repositories/`
  - SQLite implementations in `backend/app/search/infrastructure/repositories/`
- Register a public `GET /api/products/search` endpoint from the storefront route module.
- Extend `GET /api/admin/products` and `GET /api/admin/orders` to accept an optional `search` query parameter and delegate filtering to application services rather than embedding new filtering rules directly in route handlers.
- Keep the backend authoritative for filtered counts, page totals, and valid page boundaries.

## 3. Implement the frontend search surfaces

- Update the shared storefront header to include a search form that navigates to `/search?q=...`.
- Add a dedicated storefront search-results page that renders matching product cards, a visible query summary, and a no-results state.
- Add search controls to Manager Products and Manager Orders.
- Reset admin `page` state to 1 whenever the active search term changes.
- Preserve the current Material UI admin shell and table styling.

## 4. Run locally

Backend:

```bash
python -m uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```

Frontend:

```bash
npm run dev -- --host 127.0.0.1 --port 5173
```

## 5. Verify the storefront flow manually

1. Open the storefront and confirm the header shows a product search input.
2. Search for a known product name and confirm the app navigates to `/search?q=...`.
3. Confirm each matching result shows identifying product information and can open the product detail route.
4. Search for a mixed-case or whitespace-padded term and confirm the results are consistent with the plain version of the term.
5. Search for a non-existent term and confirm the UI shows a clear no-results state.

## 6. Verify the admin flows manually

1. Sign in as an admin and open Manager Products.
2. Search by product name, slug, collection, and category, confirming the table filters across the full dataset and resets to page 1.
3. Clear the Manager Products search and confirm the default list returns.
4. Open Manager Orders.
5. Search by order number, customer name, customer email, and customer phone, confirming the table filters correctly and resets to page 1.
6. Clear the Manager Orders search and confirm the default list returns.
7. Confirm both manager pages show a clear empty state when no records match.

## 7. Verify automatically

Backend:

```bash
pytest backend/tests/test_search.py backend/tests/test_app.py backend/tests/test_admin_auth.py
```

Frontend:

```bash
npm test
```

## 8. Regression focus

- Existing homepage browsing, product detail, cart, and checkout flows must continue to work.
- Existing admin pagination, order detail, and product editing/image workflows must continue to work when `search` is omitted.
- Search UI states must remain accessible, keyboard-usable, and free of contradictory loading versus empty-state rendering.
