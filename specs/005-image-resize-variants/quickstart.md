# Quickstart: Responsive Image Resize Variants

## 1. Prerequisites

- Use the existing React frontend and FastAPI backend workspace layout.
- Keep the current admin Cognito flow and manager product image upload flow in place.
- Ensure local uploads and optional S3-backed storage are both considered in verification.
- Frontend verification commands require Node.js and npm in `PATH`.

## 2. Implement the backend image pipeline

- Add a backend image-processing dependency suitable for resize and quality-preserving export.
- Extend `backend/app/storage.py` to:
  - define supported surface profiles and prefixes
  - generate variants from an uploaded source image
  - store each variant in local or S3-backed storage
  - delete all related variant assets during image cleanup
- Extend `backend/app/database.py` to persist source-image dimensions and image variant metadata.
- Update `backend/app/admin/services/manager_product_service.py` so upload, delete, and replacement flows keep variant metadata synchronized.
- Extend public and admin product response models to return structured variant data while preserving existing fallback image URLs.

## 3. Implement frontend surface-aware rendering

- Add a shared frontend helper that selects the best product image variant for a named surface.
- Update storefront image consumers to request the correct surface key:
  - homepage cards
  - hero surface
  - product detail image
  - header search thumbnail
  - cart preview and checkout summary thumbnails
- Update admin image consumers to request compact table or thumbnail variants.
- Preserve existing layouts and styling patterns while replacing single oversized image sources with the correct surface-specific variant.

## 4. Run locally

Backend:

```bash
python -m uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```

Frontend:

```bash
npm run dev -- --host 127.0.0.1 --port 5173
```

## 5. Verify upload and storage behavior manually

1. Sign in as an admin and open Manager Products.
2. Upload a new product image.
3. Confirm the image returns the expected variant metadata and surface prefixes.
4. Delete the image and confirm both the source asset and generated variants are removed.
5. Replace the primary image and confirm stale variants no longer appear.

## 6. Verify responsive image usage manually

1. Open the homepage on desktop width and confirm product cards and hero areas use the intended variants.
2. Repeat on mobile width and confirm card imagery still fits the layout without loading visibly oversized assets.
3. Open a product detail page and confirm the detail surface uses the detail-oriented variant or valid fallback.
4. Add items to cart and open checkout, confirming compact thumbnails appear correctly in cart preview and checkout summary.
5. Open the manager product table and confirm table thumbnails use the compact manager variant.
6. Trigger header search suggestions and confirm the suggestion thumbnails use the small thumbnail variant.

## 7. Verify automatically

Backend:

```bash
pytest backend/tests/test_app.py backend/tests/test_admin_auth.py
```

Frontend:

```bash
npm test
```

## 8. Regression focus

- Existing product upload, image ordering, primary-image selection, and deletion flows must remain functional.
- Storefront product browsing and product detail routes must remain functional if a variant is unavailable.
- S3-backed storage must continue working when enabled through environment configuration.
- Cart and checkout behavior must remain correct even when images are newly added to those summaries.
