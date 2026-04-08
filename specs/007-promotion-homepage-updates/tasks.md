# Tasks: Promotion and Homepage Sections Refresh

**Input**: Design documents from `/specs/007-promotion-homepage-updates/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/, quickstart.md

**Tests**: No new test-first tasks are mandated by the specification; validation focuses on independent manual checks per story plus targeted regression execution in the polish phase.

**Organization**: Tasks are grouped by user story to enable independent implementation and validation of each story after shared foundations are complete.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create feature-specific module/page scaffolds so implementation work can proceed cleanly.

- [x] T001 Create promotion backend module scaffolds in `backend/app/admin/routes/promotions.py`, `backend/app/admin/services/promotion_service.py`, and `backend/app/admin/repositories/promotion_repository.py`
- [x] T002 [P] Create promotion admin UI scaffolds in `frontend/src/admin/AdminPromotionsPage.jsx`, `frontend/src/admin/components/PromotionForm.jsx`, and `frontend/src/admin/components/PromotionListTable.jsx`
- [x] T003 [P] Add feature task placeholders to docs in `specs/007-promotion-homepage-updates/quickstart.md`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Implement shared contracts and data-access primitives that all user stories depend on.

**⚠️ CRITICAL**: No user story work should begin until this phase is complete.

- [x] T004 Wire promotion router registration into admin API composition in `backend/app/admin/routes.py`
- [x] T005 [P] Add promotion and hero response/request schemas in `backend/app/admin/models/manager_product.py` and `backend/app/public/models/homepage.py`
- [x] T006 [P] Add shared promotion data and bestseller aggregate query helpers in `backend/app/database.py`
- [x] T007 [P] Add frontend API client methods for promotions and hero actions in `frontend/src/api.js`
- [x] T008 Add admin route wiring for Promotion page in `frontend/src/App.jsx`

**Checkpoint**: Shared backend/frontend plumbing is complete, enabling independent implementation of user stories.

---

## Phase 3: User Story 1 - Manage Promotions in Admin Navigation (Priority: P1) 🎯 MVP

**Goal**: Managers can open Promotion from the sidebar and perform create, inactivate, and constrained delete actions.

**Independent Test**: Sign in as manager, open Promotion menu, create a promotion, inactivate it, and verify delete is blocked when linked products exist and succeeds when no links exist.

### Implementation for User Story 1

- [x] T009 [US1] Implement promotion repository CRUD and linkage guard queries in `backend/app/admin/repositories/promotion_repository.py`
- [x] T010 [US1] Implement promotion service workflows (create/list/update/inactivate/delete-guard) in `backend/app/admin/services/promotion_service.py`
- [x] T011 [US1] Expose promotion endpoints (`GET/POST/PATCH/DELETE`) in `backend/app/admin/routes/promotions.py`
- [x] T012 [US1] Register Promotion menu item in sidebar navigation in `frontend/src/admin/components/ManagerSidebar.jsx`
- [x] T013 [US1] Implement promotion page data loading and action handlers in `frontend/src/admin/AdminPromotionsPage.jsx`
- [x] T014 [P] [US1] Implement promotion create/edit form UI in `frontend/src/admin/components/PromotionForm.jsx`
- [x] T015 [P] [US1] Implement promotion list table with inactivate/delete actions and blocked-delete messaging in `frontend/src/admin/components/PromotionListTable.jsx`
- [x] T016 [US1] Ensure admin layout presents Promotion workspace responsively in `frontend/src/admin/AdminLayout.jsx`

**Checkpoint**: Promotion management is fully functional and testable without implementing hero action or homepage section refactor.

---

## Phase 4: User Story 2 - Control Single Hero Product (Priority: P2)

**Goal**: Managers can set a single hero product from product table actions, automatically disabling previous hero assignments.

**Independent Test**: From manager products table set one product as hero, then set another; verify exactly one product remains hero across list refreshes.

### Implementation for User Story 2

- [x] T017 [US2] Implement atomic single-hero update query workflow in `backend/app/database.py`
- [x] T018 [US2] Implement hero-assignment service with not-found and response handling in `backend/app/admin/services/manager_product_service.py`
- [x] T019 [US2] Add hero assignment endpoint in `backend/app/admin/routes/products.py`
- [x] T020 [US2] Expose hero status fields in manager product responses in `backend/app/admin/models/manager_product.py`
- [x] T021 [US2] Add "Set as Hero" action control to manager product table rows in `frontend/src/admin/components/ProductListTable.jsx`
- [x] T022 [US2] Integrate hero action API call and state refresh in `frontend/src/admin/AdminProductsPage.jsx`
- [x] T023 [US2] Surface current hero status in edit workspace summaries in `frontend/src/admin/components/ProductEditorForm.jsx`

**Checkpoint**: Hero assignment flow is independently functional and enforces a single active hero product.

---

## Phase 5: User Story 3 - See Reorganized Storefront Product Sections (Priority: P3)

**Goal**: Storefront shows Best Sellers, Celebration Favourites, and More Products with standard card styling, removed legacy sections, and responsive menus.

**Independent Test**: Load homepage with seeded data and verify section membership/order rules, removed sections, standard card class usage, and usable mobile/desktop menus.

### Implementation for User Story 3

- [x] T024 [US3] Implement bestseller aggregation and deterministic ordering queries in `backend/app/public/repositories/product_repository.py`
- [x] T025 [US3] Implement section precedence and deduplication logic in `backend/app/public/services/homepage_service.py`
- [x] T026 [US3] Update homepage response models to remove featured-product dependency and align section payload in `backend/app/public/models/homepage.py`
- [x] T027 [US3] Update homepage hook state mapping for new payload shape in `frontend/src/hooks/useHomepage.js`
- [x] T028 [US3] Remove Featured Product section rendering and use new section flow in `frontend/src/App.jsx`
- [x] T029 [US3] Apply standard product card class behavior for all homepage sections in `frontend/src/components/ProductCard.jsx` and `frontend/src/styles.css`
- [x] T030 [US3] Remove Afternoon Indulgence section titles/descriptions from catalog pagination logic in `backend/app/public/services/product_catalog_service.py`
- [x] T031 [US3] Implement responsive collapse behavior for storefront menus in `frontend/src/components/Header.jsx` and `frontend/src/styles.css`
- [ ] T032 [US3] Implement responsive collapse behavior for admin menu/sidebar in `frontend/src/admin/components/ManagerSidebar.jsx` and `frontend/src/admin/AdminLayout.jsx`

**Checkpoint**: Homepage section reorganization is complete and independently testable.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Align contracts/docs and run final regressions for integrated delivery.

- [ ] T033 [P] Align implemented API behavior with contract in `specs/007-promotion-homepage-updates/contracts/promotion-homepage.openapi.yaml`
- [ ] T034 [P] Update verification and runbook steps in `specs/007-promotion-homepage-updates/quickstart.md`
- [x] T035 [P] Run backend regression suite in `backend/tests/test_app.py`, `backend/tests/test_admin_auth.py`, and `backend/tests/test_search.py`
- [ ] T036 [P] Run frontend regression suite in `frontend/src/tests/admin/` and `frontend/src/tests/storefront/`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies, starts immediately.
- **Phase 2 (Foundational)**: Depends on Phase 1 and blocks user stories.
- **Phase 3 (US1)**: Depends on Phase 2; recommended MVP release point.
- **Phase 4 (US2)**: Depends on Phase 2; can proceed after or alongside US1 completion depending on staffing.
- **Phase 5 (US3)**: Depends on Phase 2 and benefits from US1/US2 API updates but remains independently testable.
- **Phase 6 (Polish)**: Depends on completion of selected user stories.

### User Story Dependencies

- **US1 (P1)**: No dependency on other user stories once foundational tasks are done.
- **US2 (P2)**: No dependency on US1 behavior; relies only on foundational routing/API plumbing.
- **US3 (P3)**: No strict dependency on US1/US2 behavior; relies on foundational models/API client and homepage data layer changes.

### Within Each User Story

- Backend repository/data updates before service logic.
- Service logic before route wiring.
- API integration before final UI behavior wiring.
- Complete independent test scenario before moving to next priority.

### Parallel Opportunities

- `T002` and `T003` can run in parallel during setup.
- `T005`, `T006`, and `T007` can run in parallel during foundational work.
- In US1, `T014` and `T015` can run in parallel after `T013` starts.
- In polish, `T033`, `T034`, `T035`, and `T036` can run in parallel.

---

## Parallel Example: User Story 1

```bash
Task: "Implement promotion create/edit form UI in frontend/src/admin/components/PromotionForm.jsx"
Task: "Implement promotion list table with inactivate/delete actions and blocked-delete messaging in frontend/src/admin/components/PromotionListTable.jsx"
```

## Parallel Example: Foundational Phase

```bash
Task: "Add promotion and hero response/request schemas in backend/app/admin/models/manager_product.py and backend/app/public/models/homepage.py"
Task: "Add shared promotion data and bestseller aggregate query helpers in backend/app/database.py"
Task: "Add frontend API client methods for promotions and hero actions in frontend/src/api.js"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Setup and Foundational phases.
2. Deliver User Story 1 end-to-end.
3. Validate promotion lifecycle independently and demo.

### Incremental Delivery

1. Deliver US1 (Promotion management) as business-control MVP.
2. Deliver US2 (single hero action) for merchandising control.
3. Deliver US3 (storefront section reorganization and responsive menus).
4. Finish with polish and regressions.

### Parallel Team Strategy

1. Developer A: backend promotion/hero endpoints.
2. Developer B: admin UI for Promotion and product table hero action.
3. Developer C: homepage section and responsive menu updates.

---

## Notes

- All tasks follow the required checklist format: checkbox, ID, optional `[P]`, optional `[USx]`, actionable description, and concrete file path(s).
- User story phases are independently testable as defined in the feature specification.
- Suggested MVP scope is Phase 3 (US1) after foundational completion.
