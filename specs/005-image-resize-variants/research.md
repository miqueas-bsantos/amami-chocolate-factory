# Research: Responsive Image Resize Variants

## Decision: Generate image variants during upload on the backend using Pillow

**Rationale**: The current image flow already uploads a single source file through the FastAPI backend and stores it using `backend/app/storage.py`. Generating variants at upload time keeps the authoring model unchanged for admins, avoids repeated runtime resizing, and works uniformly for both local filesystem and S3-backed storage. Pillow is the smallest practical dependency for decoding, resizing, format normalization, and quality control inside the existing Python stack.

**Alternatives considered**:
- Resize in the browser before upload: rejected because it fragments behavior across admin clients, complicates quality guarantees, and weakens server-side consistency.
- Use an external image service or CDN transformation layer: rejected because it adds infrastructure beyond the project constitution’s simplicity bias.
- Resize on every API read: rejected because repeated resizing wastes CPU and makes cache behavior harder to control.

## Decision: Represent variants as first-class records instead of a JSON blob on `product_images`

**Rationale**: The current `product_images` table stores one `storage_path` and one `public_url` per source image. The new feature needs multiple related outputs per source image, each with its own surface key, dimensions, storage path, and public URL. A dedicated variant table keeps each output queryable, simplifies cleanup on delete or replacement, and avoids embedding mutable file metadata inside opaque JSON.

**Alternatives considered**:
- Add one JSON `variants` column to `product_images`: rejected because it makes validation, fallback selection, and cleanup logic harder to reason about and test.
- Overwrite `public_url` with one selected variant and discard the rest: rejected because the feature explicitly needs multiple surfaces with separate prefixes.
- Store variants only in object storage naming conventions without database records: rejected because the API and delete flows still need deterministic variant lookup.

## Decision: Keep the existing single `image_url` fields as compatibility fallbacks while adding structured variant payloads

**Rationale**: The frontend currently expects simple `image_url`, `primary_image_url`, and `public_url` fields across storefront and admin surfaces. Preserving those fields prevents unnecessary breakage while the frontend migrates to variant selection incrementally. Structured variant metadata can be added alongside the current fields, allowing consumers to choose a named surface-specific asset and still fall back safely if a variant is unavailable.

**Alternatives considered**:
- Replace all existing image URL fields immediately: rejected because it creates a wide breaking change across storefront, admin, and test fixtures.
- Keep only one URL and compute variant paths on the client: rejected because the client should not have to infer storage structure.

## Decision: Use named surface profiles with stable prefixes instead of viewport-only variant naming

**Rationale**: The user request calls for separate prefixes by image size for specific card types and layouts. The most stable interpretation is to define named surface profiles such as `homepage-card`, `detail-hero`, `header-thumb`, `cart-summary`, and `manager-table`, and to store generated files beneath matching prefixes. This ties the media contract to actual UI surfaces rather than transient viewport labels and makes fallback rules understandable.

**Alternatives considered**:
- Name variants only by width (for example `320w`, `640w`, `960w`): rejected because the request is surface-driven and several layouts share similar widths but different aspect-ratio expectations.
- Name variants only by mobile or desktop breakpoint: rejected because some layouts need multiple compact surfaces independent of breakpoint.

## Decision: Extend cart and checkout data so compact image variants can be rendered there

**Rationale**: The current cart preview and checkout summary do not render product images, but the feature spec explicitly includes carts and checkout. The cleanest path is to preserve the current local-cart model while storing enough image metadata with cart items to render compact summary thumbnails. That keeps the feature within the current frontend architecture and avoids additional checkout lookup requests.

**Alternatives considered**:
- Treat cart and checkout as out of scope because they do not currently render images: rejected because the new spec explicitly includes them.
- Fetch product detail again during checkout just to get image variants: rejected because it adds avoidable request overhead and loading complexity.

## Decision: Apply quality safeguards by avoiding upscale variants beyond the source image’s useful dimensions and by selecting the closest available fallback

**Rationale**: The spec requires preserving quality and avoiding degraded outputs. The backend should only generate variants that the source can support without obvious quality loss, record which sizes exist, and allow the frontend to fall back to the nearest valid variant or original image when an ideal surface asset is unavailable.

**Alternatives considered**:
- Always generate every declared size, even when it requires large upscaling: rejected because it creates blurry outputs that violate the spec.
- Fail the entire upload when one variant cannot be generated: rejected because smaller surfaces may still be perfectly usable.
