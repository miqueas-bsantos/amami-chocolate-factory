# Tasks: Storefront And Admin Search

**Input**: Design documents from `/specs/004-product-search/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/, quickstart.md

**Tests**: Include backend and frontend tests for each user story because the spec defines independent test criteria for every story and the quickstart includes automated verification expectations.

**Organization**: Tasks are grouped by user story so each story can be implemented and validated independently after the foundational refactor is complete.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the package layout required by the plan before moving existing backend responsibilities.

- [x] T001 Create backend package initializers for the reorganized structure in `backend/app/public/__init__.py`, `backend/app/admin/__init__.py`, and `backend/app/search/__init__.py`
- [x] T002 [P] Create route package initializers for split endpoint registration in `backend/app/public/routes/__init__.py` and `backend/app/admin/routes/__init__.py`
- [x] T003 [P] Create search layer package initializers in `backend/app/search/domain/__init__.py`, `backend/app/search/application/__init__.py`, `backend/app/search/infrastructure/__init__.py`, and `backend/app/search/interface/__init__.py`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Reorganize the current backend around routes, models, services, and repositories so all search stories can build on the same structure.

**⚠️ CRITICAL**: No user story work should begin until this phase is complete.

- [x] T004 Split existing public request and response models into feature files in `backend/app/public/models/product.py`, `backend/app/public/models/homepage.py`, `backend/app/public/models/cart.py`, and `backend/app/public/models/checkout.py`
- [x] T005 [P] Split existing admin request and response models into feature files in `backend/app/admin/models/admin_identity.py`, `backend/app/admin/models/manager_product.py`, `backend/app/admin/models/manager_order.py`, and `backend/app/admin/models/sales_summary.py`
- [x] T006 [P] Split current public endpoints out of `backend/app/main.py` into `backend/app/public/routes/health.py`, `backend/app/public/routes/homepage.py`, `backend/app/public/routes/products.py`, `backend/app/public/routes/cart.py`, and `backend/app/public/routes/checkout.py`
- [x] T007 [P] Split current admin endpoints out of `backend/app/admin/routes.py` into `backend/app/admin/routes/identity.py`, `backend/app/admin/routes/products.py`, `backend/app/admin/routes/orders.py`, and `backend/app/admin/routes/sales_summary.py`
- [x] T008 Extract storefront database access into `backend/app/public/repositories/product_repository.py` and `backend/app/public/repositories/order_repository.py`
- [x] T009 [P] Extract admin database access into `backend/app/admin/repositories/manager_product_repository.py` and `backend/app/admin/repositories/manager_order_repository.py`
- [x] T010 Extract public business rules into `backend/app/public/services/product_catalog_service.py`, `backend/app/public/services/homepage_service.py`, `backend/app/public/services/cart_service.py`, and `backend/app/public/services/checkout_service.py`
- [x] T011 [P] Extract admin business rules into `backend/app/admin/services/manager_product_service.py`, `backend/app/admin/services/manager_order_service.py`, and `backend/app/admin/services/sales_summary_service.py`
- [x] T012 Refactor `backend/app/main.py` into a composition root that only configures lifespan, middleware, static mounts, and router registration
- [x] T013 [P] Create shared search query and result models in `backend/app/search/domain/models/search_query.py`, `backend/app/search/domain/models/product_search.py`, and `backend/app/search/domain/models/order_search.py`
- [x] T014 Create search normalization rules in `backend/app/search/domain/services/query_normalization_service.py`
- [x] T015 [P] Create the search repository contract in `backend/app/search/application/repositories/search_repository.py`

**Checkpoint**: Foundation ready. Existing backend responsibilities are separated and search stories can now be implemented independently.

---

## Phase 3: User Story 1 - Search Products From Header (Priority: P1) 🎯 MVP

**Goal**: Let storefront customers search products from the shared header and open matching results from a dedicated results page.

**Independent Test**: Enter a product-related term in the storefront header and confirm the app navigates to `/search`, shows matching products, and shows a clear no-results state for unknown terms.

### Tests for User Story 1

- [x] T016 [P] [US1] Add backend storefront search API coverage in `backend/tests/test_search.py`
- [x] T017 [P] [US1] Add frontend storefront search flow coverage in `frontend/src/tests/storefront/SearchHeaderFlow.test.jsx`

### Implementation for User Story 1

- [x] T018 [P] [US1] Implement SQLite product search reads in `backend/app/search/infrastructure/repositories/sqlite_product_search_repository.py`
- [x] T019 [US1] Implement storefront product search orchestration in `backend/app/search/application/services/search_storefront_products.py`
- [x] T020 [US1] Implement the public search endpoint in `backend/app/search/interface/routes/storefront_products.py`
- [x] T021 [US1] Register the public product search router in `backend/app/public/routes/products.py` and `backend/app/main.py`
- [x] T022 [US1] Add the storefront search client in `frontend/src/api.js`
- [x] T023 [US1] Add header search form submission behavior in `frontend/src/components/Header.jsx`
- [x] T024 [US1] Implement storefront search loading, success, empty, and error state handling in `frontend/src/search/useProductSearch.js` and `frontend/src/search/SearchResultsPage.jsx`
- [x] T025 [US1] Wire the storefront search route and result rendering in `frontend/src/App.jsx` and `frontend/src/search/SearchResultsGrid.jsx`

**Checkpoint**: User Story 1 is independently functional and testable as the MVP storefront search flow.

---

## Phase 4: User Story 2 - Search Products In Manager Products (Priority: P2)

**Goal**: Let admins filter the Manager Products table by name, slug, collection, and category with proper pagination reset and empty states.

**Independent Test**: Open Manager Products, search by known product fields, confirm the filtered table resets to page 1, and confirm clearing the term restores the default list.

### Tests for User Story 2

- [x] T026 [P] [US2] Add backend manager product search coverage in `backend/tests/test_search.py`
- [x] T027 [P] [US2] Add frontend manager product search coverage in `frontend/src/tests/admin/ManagerProductsSearch.test.jsx`

### Implementation for User Story 2

- [x] T028 [US2] Implement manager product search orchestration in `backend/app/search/application/services/search_manager_products.py`
- [x] T029 [US2] Extend SQLite product search filtering for manager result fields in `backend/app/search/infrastructure/repositories/sqlite_product_search_repository.py`
- [x] T030 [US2] Integrate manager product search routing in `backend/app/search/interface/routes/admin_products.py` and `backend/app/admin/routes/products.py`
- [x] T031 [US2] Add manager product search API support in `frontend/src/api.js`
- [x] T032 [US2] Create the shared manager search input component in `frontend/src/admin/components/ManagerSearchField.jsx`
- [x] T033 [US2] Apply manager product search state, page reset, and empty-state handling in `frontend/src/admin/AdminProductsPage.jsx`

**Checkpoint**: User Story 2 is independently functional and testable in the Manager Products workspace.

---

## Phase 5: User Story 3 - Search Clients And Orders In Manager Orders (Priority: P3)

**Goal**: Let admins filter the Manager Orders table by order number and client fields with proper pagination reset and empty states.

**Independent Test**: Open Manager Orders, search by customer name, email, phone, or order number, confirm the filtered table resets to page 1, and confirm clearing the term restores the default list.

### Tests for User Story 3

- [x] T034 [P] [US3] Add backend manager order search coverage in `backend/tests/test_search.py`
- [x] T035 [P] [US3] Add frontend manager order search coverage in `frontend/src/tests/admin/ManagerOrdersSearch.test.jsx`

### Implementation for User Story 3

- [x] T036 [P] [US3] Implement SQLite order search reads in `backend/app/search/infrastructure/repositories/sqlite_order_search_repository.py`
- [x] T037 [US3] Implement manager order search orchestration in `backend/app/search/application/services/search_manager_orders.py`
- [x] T038 [US3] Integrate manager order search routing in `backend/app/search/interface/routes/admin_orders.py` and `backend/app/admin/routes/orders.py`
- [x] T039 [US3] Add manager order search API support in `frontend/src/api.js`
- [x] T040 [US3] Apply manager order search state, page reset, and empty-state handling in `frontend/src/admin/AdminOrdersPage.jsx`

**Checkpoint**: User Story 3 is independently functional and testable in the Manager Orders workspace.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final validation and cross-story alignment.

- [ ] T041 [P] Update implementation notes and verification steps in `specs/004-product-search/quickstart.md`
- [ ] T042 [P] Align the implemented API surface with `specs/004-product-search/contracts/product-search.openapi.yaml`
- [ ] T043 [P] Run backend regression verification in `backend/tests/test_search.py`, `backend/tests/test_app.py`, and `backend/tests/test_admin_auth.py`
- [ ] T044 [P] Run frontend regression verification in `frontend/src/tests/storefront/SearchHeaderFlow.test.jsx`, `frontend/src/tests/admin/ManagerProductsSearch.test.jsx`, and `frontend/src/tests/admin/ManagerOrdersSearch.test.jsx`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1: Setup**: No dependencies and can start immediately.
- **Phase 2: Foundational**: Depends on Phase 1 and blocks all user stories because it reorganizes the current backend into routes, models, services, and repositories.
- **Phase 3: User Story 1**: Depends on Phase 2.
- **Phase 4: User Story 2**: Depends on Phase 2 and can start after foundational work, even if User Story 1 is already shipped as the MVP.
- **Phase 5: User Story 3**: Depends on Phase 2 and can start after foundational work.
- **Phase 6: Polish**: Depends on the user stories selected for delivery.

### User Story Dependencies

- **User Story 1 (P1)**: No dependency on other user stories after the foundational phase.
- **User Story 2 (P2)**: No dependency on User Story 1 behavior, but reuses the shared search domain and backend refactor completed in the foundational phase.
- **User Story 3 (P3)**: No dependency on User Story 1 or User Story 2 behavior, but reuses the shared search domain and backend refactor completed in the foundational phase.

### Within Each User Story

- Tests should be written first and should fail before implementation work begins.
- Repository work should land before service orchestration.
- Service orchestration should land before route integration.
- Backend API support should land before the corresponding frontend state wiring.

### Parallel Opportunities

- `T002` and `T003` can run in parallel after `T001`.
- `T004`, `T005`, `T006`, and `T007` can run in parallel once the package structure exists.
- `T008` and `T009` can run in parallel after the route and model split begins.
- `T010` and `T011` can run in parallel once the repositories are in place.
- Within each user story, backend and frontend tests marked `[P]` can run in parallel, and repository/model work marked `[P]` can run in parallel before service integration.

---

## Parallel Example: User Story 1

```bash
Task: "Add backend storefront search API coverage in backend/tests/test_search.py"
Task: "Add frontend storefront search flow coverage in frontend/src/tests/storefront/SearchHeaderFlow.test.jsx"

Task: "Implement SQLite product search reads in backend/app/search/infrastructure/repositories/sqlite_product_search_repository.py"
Task: "Add the storefront search client in frontend/src/api.js"
```

## Parallel Example: User Story 2

```bash
Task: "Add backend manager product search coverage in backend/tests/test_search.py"
Task: "Add frontend manager product search coverage in frontend/src/tests/admin/ManagerProductsSearch.test.jsx"

Task: "Add manager product search API support in frontend/src/api.js"
Task: "Create the shared manager search input component in frontend/src/admin/components/ManagerSearchField.jsx"
```

## Parallel Example: User Story 3

```bash
Task: "Add backend manager order search coverage in backend/tests/test_search.py"
Task: "Add frontend manager order search coverage in frontend/src/tests/admin/ManagerOrdersSearch.test.jsx"

Task: "Implement SQLite order search reads in backend/app/search/infrastructure/repositories/sqlite_order_search_repository.py"
Task: "Add manager order search API support in frontend/src/api.js"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 and Phase 2 to establish the route, model, service, and repository structure.
2. Complete Phase 3 for storefront header search.
3. Validate User Story 1 independently before expanding to manager search flows.

### Incremental Delivery

1. Finish Setup and Foundational work.
2. Deliver User Story 1 as the customer-facing MVP.
3. Deliver User Story 2 for Manager Products.
4. Deliver User Story 3 for Manager Orders.
5. Finish cross-cutting validation and documentation alignment.

### Parallel Team Strategy

1. One developer completes the backend reorganization in Phase 2.
2. After Phase 2, one developer can take storefront search, one can take manager product search, and one can take manager order search.
3. Finish with shared regression validation across backend and frontend.

---

## Notes

- `[P]` tasks target different files or independent test assets and can run in parallel.
- `[US1]`, `[US2]`, and `[US3]` map each implementation task back to a specific user story.
- Every task includes concrete file paths to keep the backlog immediately executable.
- The foundational phase intentionally includes current-code refactoring because the plan now requires route, model, service, and repository separation across the existing backend, not only the search feature.