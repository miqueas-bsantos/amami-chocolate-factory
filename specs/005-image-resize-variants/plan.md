# Implementation Plan: Responsive Image Resize Variants

**Branch**: `[005-image-resize-variants]` | **Date**: 2026-04-04 | **Spec**: [specs/005-image-resize-variants/spec.md](specs/005-image-resize-variants/spec.md)
**Input**: Feature specification from `/specs/005-image-resize-variants/spec.md`

## Summary

Add upload-time product image resizing with explicit surface-specific variants for storefront and admin layouts. The backend will generate and persist responsive image variants from a single uploaded source image, keep those variants synchronized through delete and replacement flows, and expose variant metadata alongside the current image URL contract. The frontend will continue using the existing React app structure, but image-rendering components will switch from a single `image_url` field to a shared surface-aware selector for homepage cards, hero/detail views, header search suggestions, checkout/cart summaries, and manager tables.

## Technical Context

**Language/Version**: JavaScript ES2023 on React 18.3 frontend; Python 3.14 on FastAPI backend  
**Primary Dependencies**: React Router, MUI, FastAPI, Pydantic, sqlite3, boto3, python-multipart, Pillow for backend image decoding and resizing  
**Storage**: Existing SQLite database in `backend/amami.db`; local `backend/uploads/products` and existing S3-backed object storage for product images, extended to store variant objects and metadata  
**Testing**: pytest with FastAPI TestClient/httpx for backend lifecycle and storage flows; Vitest with React Testing Library for storefront/admin image-surface selection behavior  
**Target Platform**: Browser-based storefront/admin SPA plus FastAPI API for local development and deployment  
**Project Type**: Split web application with React frontend and FastAPI backend  
**Performance Goals**: Typical product image upload processing completes within 2 seconds for standard catalog images; initial visible images on homepage, detail, cart, checkout, and manager tables avoid loading oversized originals relative to their rendered containers; variant fallbacks avoid broken-image states  
**Constraints**: Preserve the current Material UI admin experience; keep a single-upload authoring model for admins; support both local and S3-backed storage; keep `main.py` as composition only; preserve backward compatibility for existing single-url consumers while rolling in variant-aware payloads; avoid unnecessary new services or external media infrastructure  
**Scale/Scope**: One upload pipeline, one variant metadata model, five named storefront/admin surface groups (homepage/search cards, hero/detail, header search/thumbs, cart/checkout summaries, manager table thumbnails), and synchronized cleanup for image delete/replace flows

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Principle I - Static-First**: Pass. The feature stays within the existing React plus FastAPI split and only extends current product-image workflows that already require dynamic backend support.
- **Principle II - Simplicity**: Pass. The plan adds one focused imaging dependency and local variant metadata rather than introducing a separate image service, CDN transformation layer, or client-side upload editor.
- **Principle III - Accessibility & Performance**: Pass. The feature exists primarily to reduce oversized image loading while preserving stable layouts and semantic image rendering across mobile and desktop views.
- **Post-Design Recheck**: Pass. Phase 1 design keeps the current architecture, adds narrowly scoped storage and schema changes, and uses shared frontend selection helpers instead of spreading ad hoc image logic across components.

## Project Structure

### Documentation (this feature)

```text
specs/005-image-resize-variants/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── image-resize-variants.openapi.yaml
└── tasks.md
```

### Source Code (repository root)

```text
backend/
├── app/
│   ├── storage.py
│   ├── database.py
│   ├── public/
│   │   ├── models/
│   │   │   ├── homepage.py
│   │   │   └── product.py
│   │   ├── services/
│   │   │   └── product_catalog_service.py
│   │   └── routes/
│   │       └── products.py
│   └── admin/
│       ├── models/
│       │   └── manager_product.py
│       ├── services/
│       │   └── manager_product_service.py
│       └── routes/
│           └── products.py
└── tests/
    └── test_app.py

frontend/
├── src/
│   ├── App.jsx
│   ├── styles.css
│   ├── hooks/
│   │   └── useCart.js
│   ├── components/
│   │   ├── FeaturedProduct.jsx
│   │   ├── Header.jsx
│   │   ├── HeroSection.jsx
│   │   └── ProductCard.jsx
│   ├── admin/
│   │   └── components/
│   │       ├── ProductImageUploadField.jsx
│   │       └── ProductListTable.jsx
│   └── image/
│       └── selectProductImageVariant.js
└── tests/
    ├── storefront/
    └── admin/
```

**Structure Decision**: Keep the existing split React/FastAPI architecture and implement the feature by extending the current storage, database, and product payload layers rather than creating a parallel media subsystem. Backend work centers on `storage.py`, `database.py`, and existing public/admin product models and services. Frontend work centers on the current image-consuming components plus one shared image-variant selection helper.

## Complexity Tracking

No constitution violations require justification for this feature.
