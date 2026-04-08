# Implementation Plan: Promotion and Homepage Sections Refresh

**Branch**: `[007-promotion-homepage-updates]` | **Date**: 2026-04-08 | **Spec**: [specs/007-promotion-homepage-updates/spec.md](specs/007-promotion-homepage-updates/spec.md)
**Input**: Feature specification from `/specs/007-promotion-homepage-updates/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

Deliver a manager-facing promotion workspace and homepage section refresh while preserving the existing React plus FastAPI architecture. The implementation introduces dedicated admin promotion CRUD-like lifecycle operations (create, inactivate, constrained delete), adds a hero-toggle product table action that enforces single-hero exclusivity, and updates storefront section composition so Best Sellers is derived from order frequency, Celebration Favourites uses featured products, More Products contains remaining catalog entries, and legacy Featured Product/Afternoon Indulgence sections are removed. The plan keeps current API surface patterns, SQLite-backed data flow, and Material-based admin UX conventions.

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: JavaScript ES2023 on React 18.3 frontend; Python 3.14 on FastAPI backend  
**Primary Dependencies**: React Router, MUI, FastAPI, Pydantic, sqlite3, existing authFetch/authUploadFetch admin auth integration, existing homepage/search hooks  
**Storage**: Existing SQLite database in `backend/amami.db` with `products`, `promotions`, `orders`, and `order_items` tables; no new external storage service required  
**Testing**: pytest with FastAPI TestClient for backend/admin routes and homepage payload behavior; Vitest + React Testing Library for admin navigation/table actions and homepage section rendering behavior  
**Target Platform**: Browser-based storefront and admin SPA backed by FastAPI API on local/dev deployments
**Project Type**: Split web application (React frontend + FastAPI backend)  
**Performance Goals**: Homepage payload and section rendering should remain within current baseline behavior; bestseller aggregation query should remain performant for current SQLite catalog/order size; no visible regression in admin table interaction latency  
**Constraints**: Preserve existing Material Design admin experience; keep one active hero product at all times when designated; block promotion deletion when linked product relationships exist; maintain responsive menu behavior for mobile/desktop; keep `main.py` composition-only style and existing route/module boundaries  
**Scale/Scope**: One feature slice spanning admin promotion management, manager product table action enhancement, homepage section composition rules, and related API payload adjustments

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Principle I - Static-First**: Pass. The feature remains within the approved split frontend/backend architecture and only extends dynamic flows already covered by existing product/admin/order behavior.
- **Principle II - Simplicity**: Pass. The plan reuses existing FastAPI modules, SQLite schema, and frontend components/hooks without introducing new infrastructure or unnecessary abstraction layers.
- **Principle III - Accessibility & Performance**: Pass. Responsive menu behavior and section simplification improve usability, while bestseller derivation is query-based and avoids extra client round-trips.
- **Pre-Phase-0 Gate Result**: Pass. No constitution violations identified.
- **Post-Phase-1 Recheck**: Pass. `research.md`, `data-model.md`, `quickstart.md`, and the OpenAPI contract keep the same architecture, avoid unnecessary dependencies, and preserve accessibility/performance constraints.

## Project Structure

### Documentation (this feature)

```text
specs/007-promotion-homepage-updates/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── promotion-homepage.openapi.yaml
└── tasks.md
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```text
backend/
├── app/
│   ├── database.py
│   ├── public/
│   │   ├── repositories/
│   │   │   └── product_repository.py
│   │   ├── services/
│   │   │   ├── homepage_service.py
│   │   │   └── product_catalog_service.py
│   │   ├── models/
│   │   │   └── homepage.py
│   │   └── routes/
│   │       └── homepage.py
│   └── admin/
│       ├── models/
│       │   └── manager_product.py
│       ├── services/
│       │   └── manager_product_service.py
│       ├── repositories/
│       └── routes/
│           ├── products.py
│           └── (new/updated) promotions route module
└── tests/
  └── test_app.py

frontend/
├── src/
│   ├── api.js
│   ├── App.jsx
│   ├── styles.css
│   ├── hooks/
│   │   └── useHomepage.js
│   ├── components/
│   │   ├── FeaturedProduct.jsx
│   │   ├── ProductCard.jsx
│   │   └── Header.jsx
│   └── admin/
│       ├── AdminLayout.jsx
│       ├── AdminProductsPage.jsx
│       └── components/
│           ├── ManagerSidebar.jsx
│           ├── ProductListTable.jsx
│           └── (new) Promotion management components
└── tests/
  ├── admin/
  └── storefront/
```

**Structure Decision**: Keep the existing split React/FastAPI structure. Backend changes stay in current admin/public route-service-repository boundaries with minimal schema additions. Frontend changes stay in existing admin and storefront modules with no new app shell.

## Complexity Tracking

No constitution violations require justification for this feature.
