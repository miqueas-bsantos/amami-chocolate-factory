# Tasks: Responsive Image Resize Variants

**Input**: Design documents from `/specs/005-image-resize-variants/`
**Prerequisites**: plan.md (required), spec.md (required), research.md, data-model.md, contracts/, quickstart.md

**Tests**: Include backend and frontend tests for each user story because the spec defines independent test criteria for every story and the quickstart includes automated verification expectations.

**Organization**: Tasks are grouped by user story so each story can be implemented and validated independently after the shared image-variant foundation is complete.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Add the only new runtime dependency and prepare the workspace for backend image processing.

- [x] T001 Add the Pillow image-processing dependency in `backend/requirements.txt`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Create the shared storage, schema, and selection primitives that every image-variant story depends on.

**⚠️ CRITICAL**: No user story work should begin until this phase is complete.

- [x] T002 Extend product image persistence with source dimensions and variant records in `backend/app/database.py`
- [x] T003 [P] Define shared surface profiles, prefix naming, and local/S3 variant storage helpers in `backend/app/storage.py`
- [x] T004 [P] Add shared variant response models to `backend/app/public/models/product.py` and `backend/app/admin/models/manager_product.py`
- [x] T005 [P] Add the shared frontend variant selection helper in `frontend/src/image/selectProductImageVariant.js`
- [ ] T006 Project variant-aware image payloads from existing services in `backend/app/public/services/product_catalog_service.py` and `backend/app/admin/services/manager_product_service.py`

**Checkpoint**: The backend can describe source images plus variants, and the frontend has a single place to resolve surface-specific image URLs.

---

## Phase 3: User Story 1 - Upload Optimized Image Variants (Priority: P1) 🎯 MVP

**Goal**: Let admins upload one source image and have the backend generate and persist the required variant set under stable surface-specific prefixes.

**Independent Test**: Upload a new manager product image and confirm the response and follow-up product detail contain the expected variant metadata and size-prefixed storage groupings.

### Tests for User Story 1

- [x] T007 [P] [US1] Add backend upload variant generation coverage in `backend/tests/test_app.py`
- [x] T008 [P] [US1] Add admin variant metadata rendering coverage in `frontend/src/tests/admin/ManagerProductImageVariants.test.jsx`

### Implementation for User Story 1

- [x] T009 [US1] Implement upload-time variant generation and source-dimension capture in `backend/app/storage.py`
- [x] T010 [US1] Persist generated variant records during admin image upload in `backend/app/database.py` and `backend/app/admin/services/manager_product_service.py`
- [x] T011 [US1] Return variant-aware image payloads from manager product endpoints in `backend/app/admin/models/manager_product.py` and `backend/app/admin/routes/products.py`
- [x] T012 [US1] Show uploaded image variant details in `frontend/src/admin/components/ProductImageUploadField.jsx` and `frontend/src/admin/AdminProductsPage.jsx`

**Checkpoint**: Admin uploads now produce durable responsive variants and expose them through the manager product workflow.

---

## Phase 4: User Story 2 - Use Surface-Specific Images Across Storefront And Manager Views (Priority: P2)

**Goal**: Use the correct variant on homepage cards, hero/detail views, header thumbnails, cart/checkout summaries, and manager table surfaces across mobile and desktop layouts.

**Independent Test**: Open homepage, product detail, cart, checkout, header suggestions, and manager product table at mobile and desktop widths and confirm each surface uses the intended variant or valid fallback without layout breakage.

### Tests for User Story 2

- [ ] T013 [P] [US2] Add backend storefront variant payload coverage in `backend/tests/test_app.py`
- [ ] T014 [P] [US2] Add storefront surface selection coverage in `frontend/src/tests/storefront/ProductImageVariants.test.jsx`
- [ ] T015 [P] [US2] Add manager table thumbnail coverage in `frontend/src/tests/admin/ManagerProductTableImage.test.jsx`

### Implementation for User Story 2

- [ ] T016 [US2] Populate variant-aware storefront product payloads in `backend/app/public/models/product.py` and `backend/app/public/services/product_catalog_service.py`
- [ ] T017 [US2] Apply surface-aware variants to homepage cards and hero visuals in `frontend/src/components/ProductCard.jsx`, `frontend/src/components/FeaturedProduct.jsx`, and `frontend/src/components/HeroSection.jsx`
- [ ] T018 [US2] Apply surface-aware variants to product detail, cart preview, and checkout summary rendering in `frontend/src/App.jsx` and `frontend/src/hooks/useCart.js`
- [ ] T019 [US2] Apply compact thumbnail variants to header search suggestions and manager product tables in `frontend/src/components/Header.jsx` and `frontend/src/admin/components/ProductListTable.jsx`
- [ ] T020 [US2] Adjust responsive image container styling for storefront and summary surfaces in `frontend/src/styles.css`

**Checkpoint**: The main storefront and manager viewing surfaces use named image variants instead of oversized generic product images.

---

## Phase 5: User Story 3 - Preserve Visual Quality While Staying Responsive (Priority: P3)

**Goal**: Keep resized images clear and stable by preventing degraded outputs, applying fallback rules, and cleaning up obsolete variants when images change.

**Independent Test**: Upload images with different dimensions, verify that unsupported upscale variants are skipped or downgraded safely, and confirm delete/replace flows remove obsolete variants while the UI falls back cleanly.

### Tests for User Story 3

- [ ] T021 [P] [US3] Add backend quality-guard and variant-cleanup coverage in `backend/tests/test_app.py`
- [ ] T022 [P] [US3] Add frontend fallback and cart/checkout image rendering coverage in `frontend/src/tests/storefront/CartCheckoutImageVariants.test.jsx`

### Implementation for User Story 3

- [ ] T023 [US3] Enforce no-upscale quality guards and fallback variant selection in `backend/app/storage.py`
- [ ] T024 [US3] Synchronize image replacement and deletion cleanup for obsolete variants in `backend/app/database.py` and `backend/app/admin/services/manager_product_service.py`
- [ ] T025 [US3] Apply fallback-aware variant resolution to upload thumbnails, storefront surfaces, and summary views in `frontend/src/image/selectProductImageVariant.js`, `frontend/src/admin/components/ProductImageUploadField.jsx`, and `frontend/src/App.jsx`

**Checkpoint**: Variant generation preserves quality expectations, and missing or obsolete variants no longer break image rendering.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Align documentation and contracts with the implementation and run the targeted regressions.

- [ ] T026 [P] Update implementation notes and manual verification steps in `specs/005-image-resize-variants/quickstart.md`
- [ ] T027 [P] Align implemented payloads and upload responses with `specs/005-image-resize-variants/contracts/image-resize-variants.openapi.yaml`
- [ ] T028 [P] Run backend regression verification in `backend/tests/test_app.py` and `backend/tests/test_admin_auth.py`
- [ ] T029 [P] Run frontend regression verification in `frontend/src/tests/storefront/ProductImageVariants.test.jsx`, `frontend/src/tests/storefront/CartCheckoutImageVariants.test.jsx`, `frontend/src/tests/admin/ManagerProductImageVariants.test.jsx`, and `frontend/src/tests/admin/ManagerProductTableImage.test.jsx`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1: Setup**: No dependencies and can start immediately.
- **Phase 2: Foundational**: Depends on Phase 1 and blocks all user stories because variant storage, schema, and selection primitives are shared.
- **Phase 3: User Story 1**: Depends on Phase 2.
- **Phase 4: User Story 2**: Depends on Phase 2 and can start after the shared foundation even if User Story 1 ships first as the MVP.
- **Phase 5: User Story 3**: Depends on Phase 2 and builds on the same variant model and storage pipeline.
- **Phase 6: Polish**: Depends on the user stories selected for delivery.

### User Story Dependencies

- **User Story 1 (P1)**: No dependency on other user stories after the foundational phase.
- **User Story 2 (P2)**: No dependency on User Story 1 behavior, but it reuses the shared variant schema and selector added in the foundational phase.
- **User Story 3 (P3)**: No dependency on User Story 2 behavior, but it relies on the foundational variant model and strengthens the variant lifecycle introduced in User Story 1.

### Within Each User Story

- Tests should be written first and should fail before implementation work begins.
- Database and storage primitives should land before response-model or UI integration.
- Backend payload support should land before frontend surface selection.
- Each story should be validated independently before moving to the next priority.

### Parallel Opportunities

- `T003`, `T004`, and `T005` can run in parallel after `T002` starts because they touch different foundational files.
- Within User Story 1, backend and frontend tests marked `[P]` can run in parallel before implementation.
- Within User Story 2, the backend payload test and the two frontend rendering tests marked `[P]` can run in parallel.
- Within User Story 3, backend and frontend fallback tests marked `[P]` can run in parallel.

---

## Parallel Example: User Story 1

```bash
Task: "Add backend upload variant generation coverage in backend/tests/test_app.py"
Task: "Add admin variant metadata rendering coverage in frontend/src/tests/admin/ManagerProductImageVariants.test.jsx"
```

## Parallel Example: User Story 2

```bash
Task: "Add storefront surface selection coverage in frontend/src/tests/storefront/ProductImageVariants.test.jsx"
Task: "Add manager table thumbnail coverage in frontend/src/tests/admin/ManagerProductTableImage.test.jsx"
```

## Parallel Example: User Story 3

```bash
Task: "Add backend quality-guard and variant-cleanup coverage in backend/tests/test_app.py"
Task: "Add frontend fallback and cart/checkout image rendering coverage in frontend/src/tests/storefront/CartCheckoutImageVariants.test.jsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 and Phase 2 to establish variant persistence, storage helpers, and shared selection primitives.
2. Complete Phase 3 so admins can upload one source image and get generated variants with traceable metadata.
3. Validate User Story 1 independently before widening frontend surface usage.

### Incremental Delivery

1. Finish Setup and Foundational work.
2. Deliver User Story 1 as the backend-backed variant generation MVP.
3. Deliver User Story 2 for actual storefront and manager surface adoption.
4. Deliver User Story 3 for quality safeguards, cleanup, and fallback resilience.
5. Finish with documentation, contract alignment, and targeted regression validation.

### Parallel Team Strategy

1. One developer completes the shared schema and storage work in Phase 2.
2. After Phase 2, one developer can take admin upload lifecycle work while another prepares storefront/admin surface rendering tests.
3. Finish by pairing on fallback and cleanup behavior before the final regression pass.

---

## Notes

- `[P]` tasks target different files or independent test assets and can run in parallel.
- `[US1]`, `[US2]`, and `[US3]` map each implementation task back to a specific user story.
- Every task includes concrete file paths to keep the backlog immediately executable.
- The foundational phase is intentionally small but blocking because all stories depend on a shared variant schema and storage contract.