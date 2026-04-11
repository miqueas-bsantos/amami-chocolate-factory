# amami-chocolate-factory Development Guidelines

Auto-generated from all feature plans. Last updated: 2026-04-10

## Active Technologies
- JavaScript ES2023 on React 18.3 frontend; Python 3.14 on FastAPI backend + React Router, MUI, AWS Amplify for existing admin auth, FastAPI, Pydantic, sqlite3, Starlette `UploadFile` support (003-manager-dashboard)
- Existing SQLite database in `backend/amami.db`, extended with admin-facing order lifecycle fields and a `product_images` table; uploaded product images stored as app-managed files referenced from SQLite (003-manager-dashboard)
- JavaScript ES2023 on React 18.3 frontend; Python 3.14 on FastAPI backend + React Router, MUI, FastAPI, Pydantic, sqlite3, existing browser-local caching helpers (004-product-search)
- Existing SQLite database in `backend/amami.db`; search reads existing `products` and `orders` data without introducing a dedicated search engine (004-product-search)
- JavaScript ES2023 on React 18.3 frontend; Python 3.14 on FastAPI backend + React Router, MUI, FastAPI, Pydantic, sqlite3, boto3, python-multipart, Pillow for backend image decoding and resizing (005-image-resize-variants)
- Existing SQLite database in `backend/amami.db`; local `backend/uploads/products` and existing S3-backed object storage for product images, extended to store variant objects and metadata (005-image-resize-variants)
- JavaScript ES2023 on React 18.3 frontend; Python 3.14 on FastAPI backend + React Router, MUI, FastAPI, Pydantic, sqlite3, existing authFetch/authUploadFetch admin auth integration, existing homepage/search hooks (007-promotion-homepage-updates)
- Existing SQLite database in `backend/amami.db` with `products`, `promotions`, `orders`, and `order_items` tables; no new external storage service required (007-promotion-homepage-updates)
- JavaScript ES2023 on React 18.3 frontend; Python 3.14 on FastAPI backend + React Router, MUI, existing admin auth context and protected-route flow (008-responsive-manager-menu)
- N/A for this feature; existing SQLite backend remains unchanged (008-responsive-manager-menu)

- JavaScript ES2023 on React 18.3 frontend; Python 3.14 on FastAPI backend + React Router, MUI, AWS Amplify Auth for Cognito integration, FastAPI, PyJWT or equivalent JWKS-capable JWT verifier (002-admin-cognito-auth)

## Project Structure

```text
backend/
frontend/
tests/
```

## Commands

cd src; pytest; ruff check .

## Code Style

JavaScript ES2023 on React 18.3 frontend; Python 3.14 on FastAPI backend: Follow standard conventions

## Recent Changes
- 008-responsive-manager-menu: Added JavaScript ES2023 on React 18.3 frontend; Python 3.14 on FastAPI backend + React Router, MUI, existing admin auth context and protected-route flow
- 007-promotion-homepage-updates: Added JavaScript ES2023 on React 18.3 frontend; Python 3.14 on FastAPI backend + React Router, MUI, FastAPI, Pydantic, sqlite3, existing authFetch/authUploadFetch admin auth integration, existing homepage/search hooks
- 005-image-resize-variants: Added JavaScript ES2023 on React 18.3 frontend; Python 3.14 on FastAPI backend + React Router, MUI, FastAPI, Pydantic, sqlite3, boto3, python-multipart, Pillow for backend image decoding and resizing


<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
