# Implementation Plan: Storefront And Admin Search

**Branch**: `[004-product-search]` | **Date**: 2026-04-04 | **Spec**: [specs/004-product-search/spec.md](specs/004-product-search/spec.md)
**Input**: Feature specification from `/specs/004-product-search/spec.md`

## Summary

Add a customer-facing product search entry point to the storefront header and server-backed search controls to Manager Products and Manager Orders. The implementation will use a lightweight Clean Architecture approach for the search feature, but the backend reorganization should apply to the current codebase structure as well: existing public and admin endpoints should be split into dedicated route modules, Pydantic and domain models should move into model folders by feature, business rules should live in services, and all SQLite access should live in repositories. The storefront will navigate header searches to a dedicated results page backed by a public product-search endpoint, while both admin list endpoints will accept an optional `search` query parameter and reset filtered results to page 1.

## Technical Context

**Language/Version**: JavaScript ES2023 on React 18.3 frontend; Python 3.14 on FastAPI backend  
**Primary Dependencies**: React Router, MUI, FastAPI, Pydantic, sqlite3, existing browser-local caching helpers  
**Storage**: Existing SQLite database in `backend/amami.db`; search reads existing `products` and `orders` data without introducing a dedicated search engine  
**Testing**: pytest with FastAPI TestClient/httpx for backend contracts and use-case coverage; Vitest and React Testing Library for storefront header search, search results page, and admin list filtering flows  
**Target Platform**: Browser-based storefront/admin SPA with a FastAPI API for local development and deployment  
**Project Type**: Split web application with React frontend and FastAPI backend  
**Performance Goals**: Storefront search results returned in under 300 ms on the local seeded dataset; admin filtered list requests complete in under 250 ms on the same dataset; visible page reset and empty-state transitions occur without contradictory loading states  
**Constraints**: Preserve the current Material UI admin experience; keep search case-insensitive and whitespace-tolerant across all surfaces; support accent-consistent matching without adding external search infrastructure; keep pagination authoritative on the backend; separate existing and new backend routes, models, services, and repositories into dedicated modules instead of adding more mixed responsibility files; keep `main.py` limited to app wiring and router registration; avoid unnecessary abstractions while still removing the current mixed endpoint-plus-business-logic organization  
**Scale/Scope**: Three search experiences (storefront header, manager products, manager orders), one new public search endpoint, two existing admin endpoints extended with filtering, one dedicated storefront results route, and focused regression coverage for query normalization, filtering, pagination reset, empty states, and navigation

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Principle I - Static-First**: Pass. The feature stays within the approved split React plus FastAPI architecture and only extends customer discovery and authenticated admin workflows already served by the backend.
- **Principle II - Simplicity**: Pass. The design avoids Elasticsearch, SQLite FTS, or a broad repository rewrite. Clean Architecture is applied only to the new search slice so shared normalization and filtering rules are not duplicated across three interfaces.
- **Principle III - Accessibility & Performance**: Pass. The storefront header search, results page, and admin filter controls will use semantic forms, keyboard-accessible controls, explicit empty states, and server-driven filtering sized for the current SQLite dataset.
- **Post-Design Recheck**: Pass. Phase 1 design keeps the layering narrow, introduces only one new feature-local backend module, and reuses the existing frontend structure instead of creating a parallel application shell.

## Project Structure

### Documentation (this feature)

```text
specs/004-product-search/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── product-search.openapi.yaml
└── tasks.md
```

### Source Code (repository root)

```text
backend/
├── app/
│   ├── main.py
│   ├── public/
│   │   ├── routes/
│   │   │   ├── cart.py
│   │   │   ├── checkout.py
│   │   │   ├── health.py
│   │   │   ├── homepage.py
│   │   │   └── products.py
│   │   ├── models/
│   │   │   ├── cart.py
│   │   │   ├── checkout.py
│   │   │   ├── homepage.py
│   │   │   └── product.py
│   │   ├── services/
│   │   │   ├── cart_service.py
│   │   │   ├── checkout_service.py
│   │   │   ├── homepage_service.py
│   │   │   └── product_catalog_service.py
│   │   └── repositories/
│   │       ├── order_repository.py
│   │       └── product_repository.py
│   ├── admin/
│   │   ├── routes/
│   │   │   ├── identity.py
│   │   │   ├── orders.py
│   │   │   ├── products.py
│   │   │   └── sales_summary.py
│   │   ├── models/
│   │   │   ├── admin_identity.py
│   │   │   ├── manager_order.py
│   │   │   ├── manager_product.py
│   │   │   └── sales_summary.py
│   │   ├── services/
│   │   │   ├── manager_order_service.py
│   │   │   ├── manager_product_service.py
│   │   │   └── sales_summary_service.py
│   │   └── repositories/
│   │       ├── manager_order_repository.py
│   │       └── manager_product_repository.py
│   └── search/
│       ├── domain/
│       │   ├── models/
│       │   │   ├── order_search.py
│       │   │   ├── product_search.py
│       │   │   └── search_query.py
│       │   └── services/
│       │       └── query_normalization_service.py
│       ├── application/
│       │   ├── services/
│       │   │   ├── search_manager_orders.py
│       │   │   ├── search_manager_products.py
│       │   │   └── search_storefront_products.py
│       │   └── repositories/
│       │       └── search_repository.py
│       ├── infrastructure/
│       │   └── repositories/
│       │       ├── sqlite_order_search_repository.py
│       │       └── sqlite_product_search_repository.py
│       └── interface/
│           └── routes/
│               ├── admin_orders.py
│               ├── admin_products.py
│               └── storefront_products.py
└── tests/
    ├── test_app.py
    ├── test_admin_auth.py
    └── test_search.py

frontend/
├── src/
│   ├── App.jsx
│   ├── api.js
│   ├── components/
│   │   └── Header.jsx
│   ├── search/
│   │   ├── SearchResultsPage.jsx
│   │   ├── SearchResultsGrid.jsx
│   │   └── useProductSearch.js
│   ├── admin/
│   │   ├── AdminProductsPage.jsx
│   │   ├── AdminOrdersPage.jsx
│   │   └── components/
│   │       └── ManagerSearchField.jsx
│   └── tests/
│       ├── admin/
│       └── storefront/
└── package.json
```

**Structure Decision**: Keep the existing split frontend and backend layout, but apply responsibility-based organization to the current backend as well as the new search feature. `main.py` should become a composition root only. Existing public endpoints such as homepage, products, cart, checkout, and health should move into dedicated public route modules backed by feature-specific services and repositories. Existing admin endpoints such as identity, products, orders, image operations, and sales summary should move into dedicated admin route modules backed by admin services and repositories. The new search feature then fits into that same structure with its own domain, application, infrastructure, and interface folders. This keeps the full backend aligned with Clean Architecture rather than limiting the organization improvement to search alone.

## Complexity Tracking

No constitution violations require justification for this feature.

