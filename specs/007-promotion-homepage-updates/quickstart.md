# Quickstart: Promotion and Homepage Sections Refresh

## 1. Prerequisites

- Use the existing split workspace with React frontend and FastAPI backend.
- Ensure SQLite database initialization and seed flow remains available.
- Use authenticated admin access for manager routes.
- Frontend checks require Node.js/npm in PATH.

## Task Progress Placeholders

- [ ] Phase 1 complete: setup scaffolds and routing foundations
- [ ] Phase 2 complete: shared promotion/hero schemas, DB helpers, and API clients
- [ ] Phase 3 complete: promotion management MVP (US1)
- [ ] Phase 4 complete: single hero product action (US2)
- [ ] Phase 5 complete: homepage section reorganization and responsive menus (US3)
- [ ] Phase 6 complete: polish, contract alignment, and regression runs

## 2. Implement backend promotion management

- Add admin promotion route module(s) under `backend/app/admin/routes/` and register in admin router composition.
- Add service/repository logic for promotion list, create, update/inactivate, and constrained delete.
- Enforce deletion rule: return a clear business error when linked products exist.
- Add or confirm repository query for checking promotion-product linkage count.

## 3. Implement backend hero action

- Add manager product action endpoint (for example `/api/admin/products/{productId}/hero`) to set selected product as hero.
- Implement atomic update logic to guarantee only one product remains hero after each action.
- Return enough response data for UI table refresh and confirmation feedback.

## 4. Implement homepage composition updates

- Update homepage service/repository logic to produce sections:
  - Best Sellers (order frequency from order_items grouped by product_id joined to products)
  - Celebration Favourites (products where is_featured is true)
  - More Products (all remaining products not assigned above)
- Remove Featured Product and Afternoon Indulgence section behavior from homepage payload generation.
- Ensure deterministic ordering for tied bestseller counts.

## 5. Implement frontend admin updates

- Add Promotion menu item to manager sidebar navigation.
- Build Promotion management page/components with create, inactivate, delete actions.
- Integrate new API methods in `frontend/src/api.js`.
- Add product-table action for "Set as Hero" and refresh table/detail state after update.

## 6. Implement frontend storefront updates

- Remove Featured Product section from homepage rendering flow.
- Remove Afternoon Indulgence section rendering.
- Render sections based on updated payload and enforce `product-card--standard` for cards in Best Sellers, Celebration Favourites, and More Products.
- Adjust menu/header behavior so navigation collapses and remains usable on mobile and desktop widths.

## 7. Run locally

Backend:

```bash
python -m uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```

Frontend:

```bash
npm run dev -- --host 127.0.0.1 --port 5173
```

## 8. Verify manually

1. Sign in as admin and confirm Promotion menu appears in sidebar.
2. Create a promotion, inactivate it, and reactivate/edit if supported.
3. Attempt to delete a promotion linked to a product and verify deletion is blocked with message.
4. Delete a promotion with no linked products and verify success.
5. In Manager Products table, set a product as hero and verify previous hero is disabled.
6. Load homepage and confirm sections are Best Sellers, Celebration Favourites, and More Products only.
7. Confirm Featured Product and Afternoon Indulgence are absent.
8. Confirm cards in all three sections use standard class styling.
9. Verify menu usability and collapse behavior on mobile and desktop widths.

## 9. Verify automatically

Backend:

```bash
pytest backend/tests/test_app.py backend/tests/test_admin_auth.py backend/tests/test_search.py
```

Frontend:

```bash
npm test
```

## 10. Regression focus

- Existing admin product CRUD, image upload/reorder, and order-management flows remain intact.
- Homepage, product detail, search, cart, and checkout continue to function without payload shape regressions.
- Authentication guards for admin endpoints continue to enforce authorization.
