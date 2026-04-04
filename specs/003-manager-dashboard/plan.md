# Implementation Plan: Manager Dashboard And Admin Workflows

**Branch**: `[003-manager-dashboard]` | **Date**: 2026-04-04 | **Spec**: [specs/003-manager-dashboard/spec.md](specs/003-manager-dashboard/spec.md)
**Input**: Feature specification from `/specs/003-manager-dashboard/spec.md`

## Summary

Extend the existing authenticated admin area into a manager workspace centered on orders and catalog operations. The frontend will replace the current generic admin landing experience with a sidebar-based manager shell, redirect successful logins and `/admin` visits to `/admin/orders`, and add dedicated products and orders pages. The backend will add protected admin APIs for paginated products, product creation and editing, product image uploads, paginated order review, order detail and status updates, and a daily sales summary over a selectable date range. SQLite remains the source of truth, order lifecycle values are normalized to `pending`, `sold`, and `canceled`, and the sales chart stays lightweight to preserve the project's simplicity constraints.

## Technical Context

**Language/Version**: JavaScript ES2023 on React 18.3 frontend; Python 3.14 on FastAPI backend  
**Primary Dependencies**: React Router, MUI, AWS Amplify for existing admin auth, FastAPI, Pydantic, sqlite3, Starlette `UploadFile` support  
**Storage**: Existing SQLite database in `backend/amami.db`, extended with admin-facing order lifecycle fields and a `product_images` table; uploaded product images stored as app-managed files referenced from SQLite  
**Testing**: pytest and httpx/TestClient for backend admin APIs; Vitest and React Testing Library for route redirects, sidebar navigation, pagination, product workflows, and order workflows  
**Target Platform**: Browser-based admin SPA plus FastAPI API in local development and deployed environments  
**Project Type**: Split web application with React frontend and FastAPI backend  
**Performance Goals**: Authenticated manager shell visible in under 1 second on a warm session; paginated manager list requests complete in under 300 ms against the local SQLite dataset; sales summary renders the default 30-day chart without noticeable UI blocking  
**Constraints**: Preserve existing storefront behavior; enforce 20 items per page for all admin list tables; keep admin routes protected end-to-end; avoid heavy new frontend dependencies when the existing stack can satisfy the feature; provide accessible navigation, forms, and chart labeling  
**Scale/Scope**: Two primary manager pages (`/admin/orders` and `/admin/products`), one shared sidebar shell, product create/edit/image/promo flows, order list/detail/status flows, one date-filtered sales summary endpoint, and focused regression coverage around admin routing and backend admin data handling

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Principle I - Static-First**: Pass. This feature stays within the constitution's allowed split frontend/backend architecture for authenticated internal admin behavior and does not broaden the backend beyond manager operations already justified by the spec.
- **Principle II - Simplicity**: Pass. The design extends the existing React, FastAPI, and SQLite stack, adds only targeted admin routes and data structures, and avoids introducing a dedicated analytics service or a heavyweight charting framework.
- **Principle III - Accessibility & Performance**: Pass. The sidebar, tables, forms, pagination controls, and reporting views can be built with semantic MUI primitives, keyboard support, empty states, and low-overhead chart rendering.
- **Post-Design Recheck**: Pass. Phase 1 design keeps the implementation bounded to existing project layers and adds only the minimum backend and frontend surfaces required by the spec.

## Project Structure

### Documentation (this feature)

```text
specs/003-manager-dashboard/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── manager-dashboard.openapi.yaml
└── tasks.md
```

### Source Code (repository root)

```text
backend/
├── app/
│   ├── main.py
│   ├── database.py
│   ├── schemas.py
│   ├── seed.py
│   ├── admin/
│   │   └── routes.py
│   └── auth/
│       ├── config.py
│       ├── dependencies.py
│       └── jwks.py
└── tests/
    ├── test_admin_auth.py
    └── test_app.py

frontend/
├── src/
│   ├── App.jsx
│   ├── api.js
│   ├── admin/
│   │   ├── AdminLayout.jsx
│   │   ├── AdminHomePage.jsx
│   │   ├── AdminLoginPage.jsx
│   │   ├── ForgotPasswordPage.jsx
│   │   ├── AdminOrdersPage.jsx
│   │   ├── AdminProductsPage.jsx
│   │   └── components/
│   ├── auth/
│   │   ├── AuthProvider.jsx
│   │   ├── RequireAdminRoute.jsx
│   │   ├── authFetch.js
│   │   └── cognito.js
│   └── tests/
│       ├── auth/
│       └── admin/
└── package.json
```

**Structure Decision**: Keep the existing split web application layout. Extend the current `frontend/src/admin` area into nested manager pages and components, and expand `backend/app/admin/routes.py` plus shared schema/database helpers for the required protected data operations. This keeps the feature close to the established admin auth flow instead of introducing parallel modules or services.

## Complexity Tracking

No constitution violations require justification for this feature.