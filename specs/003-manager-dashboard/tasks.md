# Tasks: Manager Dashboard And Admin Workflows

**Input**: Design documents from `/specs/003-manager-dashboard/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md, contracts/manager-dashboard.openapi.yaml

**Tests**: Automated backend and frontend tests are required because the plan and quickstart call for verified admin routing, paginated manager APIs, product workflows, order workflows, and sales summary behavior.

**Organization**: Tasks are ordered by dependency and grouped into setup, foundation, then one phase per user story so each increment can be implemented and validated with clear backend, frontend, integration, and testing steps.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Prepare shared repo-level support for manager workflow development and verification.

### Setup

- [x] T001 [P] Add manager dashboard frontend test commands and coverage hooks in `frontend/package.json`
- [x] T002 [P] Add manager upload storage setup and static file serving for product images in `backend/app/main.py`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish shared data, schemas, auth coverage, and API helpers that all manager stories depend on.

**⚠️ CRITICAL**: No user story work should begin until this phase is complete.

### Backend

- [x] T003 Update SQLite schema creation and migration/backfill logic for product-owned promo fields, `product_images`, and normalized `pending`/`sold`/`canceled` order states in `backend/app/database.py`
- [x] T004 [P] Align seeded development data with manager product and order expectations in `backend/app/seed.py`
- [x] T005 [P] Add shared manager request and response models, including fixed-size paginated page schemas, in `backend/app/schemas.py`

### Frontend

- [x] T006 [P] Add shared manager API helpers and the fixed 20-item page-size constant in `frontend/src/api.js`
- [x] T007 Extend authenticated request utilities to support both JSON and multipart manager operations in `frontend/src/auth/authFetch.js`

### Testing

- [x] T008 [P] Add protected-route regression coverage for the new manager API surfaces in `backend/tests/test_admin_auth.py`

**Checkpoint**: Shared manager data contracts, upload plumbing, and authenticated API access are ready for story implementation.

---

## Phase 3: User Story 1 - Start work from the orders workspace (Priority: P1) 🎯 MVP

**Goal**: Make `/admin/orders` the default protected destination and deliver the reusable manager shell with sidebar navigation and an initial orders workspace.

**Independent Test**: Sign in as an admin, confirm the app lands on `/admin/orders`, verify `/admin` also redirects there, and confirm the sidebar lets the user switch between Orders and Products while showing the active section.

### Tests for User Story 1

- [x] T009 [P] [US1] Add frontend redirect and sidebar navigation tests in `frontend/src/tests/admin/AdminRouting.test.jsx`
- [x] T010 [P] [US1] Add backend smoke coverage for the default orders-page data load in `backend/tests/test_app.py`

### Backend for User Story 1

- [x] T011 [US1] Implement 20-item paginated order overview queries for the default manager landing page in `backend/app/database.py`
- [x] T012 [US1] Implement `GET /api/admin/orders` to return manager order summaries for the landing workspace in `backend/app/admin/routes.py`

### Frontend for User Story 1

- [x] T013 [P] [US1] Create the manager sidebar navigation component with active-route state in `frontend/src/admin/components/ManagerSidebar.jsx`
- [x] T014 [P] [US1] Create shared manager pagination and empty-state UI primitives in `frontend/src/admin/components/ManagerPagination.jsx`
- [x] T015 [US1] Replace the generic protected admin shell with a nested manager layout in `frontend/src/admin/AdminLayout.jsx`
- [x] T016 [US1] Create the initial manager orders workspace with the overview table shell and pagination controls in `frontend/src/admin/AdminOrdersPage.jsx`

### Integration for User Story 1

- [x] T017 [US1] Redirect successful admin sign-in and bare `/admin` entry to `/admin/orders` in `frontend/src/auth/AuthProvider.jsx`, `frontend/src/auth/RequireAdminRoute.jsx`, and `frontend/src/App.jsx`
- [x] T018 [US1] Repurpose the current protected admin home route into a manager redirect shim in `frontend/src/admin/AdminHomePage.jsx`

**Checkpoint**: User Story 1 is functional as the MVP manager shell and default orders landing experience.

---

## Phase 4: User Story 2 - Manage the product catalog (Priority: P2)

**Goal**: Deliver paginated product management with product creation, editing, promotion updates, and image upload inside Manager Products.

**Independent Test**: Open Manager Products, create a product with required fields, upload at least one image, edit product and promotion data, and verify the updated record appears in the 20-item paginated list with correct empty-state handling.

### Tests for User Story 2

- [x] T019 [P] [US2] Add backend tests for product list pagination, product creation, product updates, and image uploads in `backend/tests/test_app.py`
- [x] T020 [P] [US2] Add frontend product workflow coverage for creation, editing, upload, and pagination in `frontend/src/tests/admin/ManagerProductsFlow.test.jsx`

### Backend for User Story 2

- [x] T021 [US2] Implement paginated product list, product creation, and product update queries with promotion persistence in `backend/app/database.py`
- [x] T022 [US2] Implement `GET /api/admin/products`, `POST /api/admin/products`, and `PATCH /api/admin/products/{productId}` in `backend/app/admin/routes.py`
- [x] T023 [US2] Implement `POST /api/admin/products/{productId}/images` with image validation, sort ordering, and primary-image updates in `backend/app/admin/routes.py`

### Frontend for User Story 2

- [x] T024 [P] [US2] Create the manager product editor form for required fields and promotion metadata in `frontend/src/admin/components/ProductEditorForm.jsx`
- [x] T025 [P] [US2] Create product image upload and product list table components in `frontend/src/admin/components/ProductImageUploadField.jsx` and `frontend/src/admin/components/ProductListTable.jsx`
- [x] T026 [US2] Build the Manager Products page with create, edit, upload, pagination, and empty-state flows in `frontend/src/admin/AdminProductsPage.jsx`

### Integration for User Story 2

- [x] T027 [US2] Wire manager product API calls, validation error handling, and post-save refresh behavior in `frontend/src/api.js` and `frontend/src/admin/AdminProductsPage.jsx`
- [x] T028 [US2] Add Manager Products navigation into the shared manager shell and route tree in `frontend/src/admin/AdminLayout.jsx` and `frontend/src/App.jsx`

**Checkpoint**: User Story 2 is independently functional through the shared manager shell and product workflows are contract-aligned.

---

## Phase 5: User Story 3 - Review orders and sales trends (Priority: P3)

**Goal**: Complete manager order operations with detail viewing, status updates, and a date-filtered 30-day sales summary on the orders workspace.

**Independent Test**: Open Manager Orders, browse paginated orders, inspect an order detail, change status to a supported value, confirm invalid statuses are rejected, and verify the default and custom-range sales summary renders correct non-empty and zero-data states.

### Tests for User Story 3

- [x] T029 [P] [US3] Add backend tests for order detail, allowed status transitions, invalid status rejection, pagination, and sales summary ranges in `backend/tests/test_app.py`
- [x] T030 [P] [US3] Add frontend orders workspace and sales summary tests in `frontend/src/tests/admin/ManagerOrdersFlow.test.jsx`

### Backend for User Story 3

- [x] T031 [US3] Implement order detail queries, status mutation rules, and zero-filled daily sales summary aggregation in `backend/app/database.py`
- [x] T032 [US3] Implement `GET /api/admin/orders/{orderId}`, `PATCH /api/admin/orders/{orderId}/status`, and `GET /api/admin/sales-summary` in `backend/app/admin/routes.py`

### Frontend for User Story 3

- [x] T033 [P] [US3] Create the order detail drawer and lightweight sales summary chart components in `frontend/src/admin/components/OrderDetailDrawer.jsx` and `frontend/src/admin/components/SalesSummaryChart.jsx`
- [x] T034 [US3] Extend the Manager Orders page with detail access, status controls, date-range filters, totals, and zero-data states in `frontend/src/admin/AdminOrdersPage.jsx`

### Integration for User Story 3

- [x] T035 [US3] Wire order detail loading, status updates, and sales summary fetching into the orders workspace in `frontend/src/api.js` and `frontend/src/admin/AdminOrdersPage.jsx`

**Checkpoint**: User Story 3 completes manager order review and lightweight reporting in the default manager workspace.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Finish verification and documentation that span multiple manager stories without adding new scope.

### Validation

- [x] T036 [P] Reconcile manual verification steps and regression notes with the implemented manager flows in `specs/003-manager-dashboard/quickstart.md`
- [x] T037 [P] Run backend manager regression coverage in `backend/tests/test_admin_auth.py` and `backend/tests/test_app.py`
- [ ] T038 [P] Run frontend manager regression coverage in `frontend/src/tests/auth/AdminAuthFlow.test.jsx`, `frontend/src/tests/admin/AdminRouting.test.jsx`, `frontend/src/tests/admin/ManagerProductsFlow.test.jsx`, and `frontend/src/tests/admin/ManagerOrdersFlow.test.jsx`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1: Setup**: Starts immediately and prepares shared test and upload support.
- **Phase 2: Foundational**: Depends on Phase 1 and blocks all story work because every manager route depends on normalized schema, shared manager schemas, and authenticated request helpers.
- **Phase 3: User Story 1**: Depends on Phase 2 and delivers the MVP manager shell plus the default `/admin/orders` landing flow.
- **Phase 4: User Story 2**: Depends on Phase 2 and the shared manager shell from User Story 1.
- **Phase 5: User Story 3**: Depends on Phase 2 and extends the User Story 1 orders workspace.
- **Phase 6: Polish**: Depends on completion of the desired user stories.

### User Story Dependencies

- **User Story 1 (P1)**: No story-level dependencies after the foundational phase.
- **User Story 2 (P2)**: Depends on User Story 1 for the shared manager layout, sidebar navigation, and protected route tree.
- **User Story 3 (P3)**: Depends on User Story 1 for the orders workspace route and reuses foundational schema changes from Phase 2.

### Critical Dependency Chain

- `T003 -> T005 -> T011/T021/T031 -> T012/T022/T023/T032 -> T027/T035`
- `T002 -> T023 -> T025/T026`
- `T006/T007 -> T017 -> T026/T034`
- `T011/T012 -> T016 -> T034`

### Within Each User Story

- Write the story-specific tests before implementation and confirm they fail against the missing behavior.
- Complete backend query and validation work before exposing or expanding the FastAPI route handlers.
- Build supporting frontend components before integrating the full page-level workflow.
- Finish route wiring and API integration last so each story can be validated end to end.

---

## Parallel Opportunities

- `T001` and `T002` can run in parallel because they touch separate setup concerns.
- `T004`, `T005`, `T006`, and `T008` can run in parallel after `T003` establishes the schema direction.
- In User Story 1, `T009`, `T010`, `T013`, and `T014` can run in parallel.
- In User Story 2, `T019`, `T020`, `T024`, and `T025` can run in parallel.
- In User Story 3, `T029`, `T030`, and `T033` can run in parallel.

---

## Parallel Example: User Story 1

```text
Task: "T009 [US1] Add frontend redirect and sidebar navigation tests in frontend/src/tests/admin/AdminRouting.test.jsx"
Task: "T013 [US1] Create the manager sidebar navigation component with active-route state in frontend/src/admin/components/ManagerSidebar.jsx"
Task: "T014 [US1] Create shared manager pagination and empty-state UI primitives in frontend/src/admin/components/ManagerPagination.jsx"
```

## Parallel Example: User Story 2

```text
Task: "T020 [US2] Add frontend product workflow coverage in frontend/src/tests/admin/ManagerProductsFlow.test.jsx"
Task: "T024 [US2] Create the manager product editor form in frontend/src/admin/components/ProductEditorForm.jsx"
Task: "T025 [US2] Create product image upload and product list table components in frontend/src/admin/components/ProductImageUploadField.jsx and frontend/src/admin/components/ProductListTable.jsx"
```

## Parallel Example: User Story 3

```text
Task: "T029 [US3] Add backend tests for order detail, status transitions, and sales summary ranges in backend/tests/test_app.py"
Task: "T030 [US3] Add frontend orders workspace and sales summary tests in frontend/src/tests/admin/ManagerOrdersFlow.test.jsx"
Task: "T033 [US3] Create the order detail drawer and lightweight sales summary chart components in frontend/src/admin/components/OrderDetailDrawer.jsx and frontend/src/admin/components/SalesSummaryChart.jsx"
```

---

## Implementation Strategy

### MVP First

1. Complete Phase 1 and Phase 2.
2. Complete User Story 1 to establish the default manager landing path and shared shell.
3. Validate redirects, sidebar navigation, and default orders-page loading before expanding the feature.

### Incremental Delivery

1. Deliver the manager shell and `/admin/orders` routing first.
2. Add the full product workflow second without changing storefront behavior.
3. Add order detail, status updates, and sales summary last on top of the existing orders workspace.

### Suggested MVP Scope

- Phase 1
- Phase 2
- Phase 3 (User Story 1 only)

---

## Notes

- All tasks follow the required checklist format: checkbox, task ID, optional `[P]`, required story label for story phases, and exact file paths.
- The task plan stays within the defined feature scope: manager shell, products, orders, pagination, uploads, and sales summary only.