# Data Model: Responsive Image Resize Variants

## SourceProductImage

- **Purpose**: Represents the original product image uploaded by an admin and acts as the parent record for all generated display variants.
- **Fields**:
  - `id`
  - `productId`
  - `fileName`
  - `contentType`
  - `storagePath`
  - `publicUrl`
  - `width`
  - `height`
  - `sortOrder`
  - `isPrimary`
  - `createdAt`
- **Validation rules**:
  - Must reference an existing product.
  - Must retain the original uploaded asset or a canonical base asset used to derive all variants.
  - `width` and `height` must describe the stored source image dimensions.

## ProductImageVariant

- **Purpose**: Represents one generated resized output associated with a source product image and targeted at a named display surface.
- **Fields**:
  - `id`
  - `imageId`
  - `surfaceKey`
  - `variantKey`
  - `storagePath`
  - `publicUrl`
  - `width`
  - `height`
  - `qualityLabel`
  - `createdAt`
- **Validation rules**:
  - `imageId` must reference an existing `SourceProductImage`.
  - `surfaceKey` must map to a supported surface profile.
  - `variantKey` must be unique within a source image.
  - `width` and `height` must reflect the actual stored variant dimensions.
  - A variant skipped because of quality constraints must not appear as a normal successful variant record.

## SurfaceProfile

- **Purpose**: Defines the intended display surface for responsive image selection and variant generation.
- **Fields**:
  - `key`: One of `homepage-card`, `detail-hero`, `header-thumb`, `cart-summary`, `manager-table`
  - `prefix`
  - `targetWidth`
  - `targetHeight`
  - `fitMode`
  - `fallbackOrder`
- **Validation rules**:
  - Each supported surface must have a stable key and storage prefix.
  - `fallbackOrder` must reference only other supported surfaces or the original image.

## ProductImageVariantMap

- **Purpose**: Represents the API-facing grouped image payload returned for storefront and admin consumers.
- **Fields**:
  - `original`
  - `surfaces`: Map of surface key to selected variant metadata
  - `fallbackUrl`
- **Validation rules**:
  - `fallbackUrl` must always point to a valid displayable asset.
  - Missing surface entries are allowed only when fallback rules can still render the image safely.

## CartLineImageSnapshot

- **Purpose**: Captures the compact image metadata needed for cart preview and checkout summary rendering without extra fetches.
- **Fields**:
  - `productId`
  - `name`
  - `slug`
  - `cartImageUrl`
  - `imageVariants`
- **Validation rules**:
  - Must be derived from the currently selected primary product image at add-to-cart time.
  - Must preserve a compact fallback image even if the ideal cart-summary variant is missing.

## State Transitions

- `uploaded -> variants-generated -> published`
- `uploaded -> partial-variants-generated -> published-with-fallbacks`
- `published -> replaced -> obsolete`
- `published -> deleted -> removed`

## Relationships

- One `SourceProductImage` belongs to one product.
- One `SourceProductImage` has many `ProductImageVariant` records.
- Many frontend surfaces can resolve through one `ProductImageVariantMap`.
- One cart line snapshot references one product and one primary image state at the time it was added.
