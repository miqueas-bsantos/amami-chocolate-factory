# Data Model: Manager Dashboard And Admin Workflows

## ManagerNavigationItem

- **Purpose**: Represents a sidebar destination in the protected manager shell.
- **Fields**:
  - `id`: Stable navigation identifier.
  - `label`: Human-readable menu text.
  - `path`: Route destination.
  - `isDefault`: Boolean indicating whether the item is the default post-login target.
  - `isActive`: Derived flag for the current route.
- **Validation rules**:
  - Exactly one item in the manager sidebar may be marked `isDefault=true`.
  - `path` must map to a protected admin route.

## ProductRecord

- **Purpose**: Represents a catalog product that managers can create and maintain.
- **Fields**:
  - `id`
  - `slug`
  - `name`
  - `category`
  - `collection`
  - `tagline`
  - `description`
  - `priceCents`
  - `inventoryCount`
  - `accentFrom`
  - `accentTo`
  - `promo`: Optional `ProductPromotion`
  - `images`: Ordered list of `ProductImage`
  - `createdAt`
  - `updatedAt`
- **Validation rules**:
  - `slug`, `name`, `category`, `collection`, `tagline`, `description`, and `priceCents` are required for create and update flows.
  - `priceCents` must be greater than zero.
  - `inventoryCount` must be zero or greater.
  - At most one related image may be marked as the primary image.

## ProductImage

- **Purpose**: Stores metadata for an uploaded product image.
- **Fields**:
  - `id`
  - `productId`
  - `fileName`
  - `contentType`
  - `storagePath`
  - `publicUrl`
  - `sortOrder`
  - `isPrimary`
  - `createdAt`
- **Validation rules**:
  - `productId` must reference an existing product.
  - `contentType` must be an allowed image media type.
  - `sortOrder` must be unique within a product's image list.

## ProductPromotion

- **Purpose**: Captures optional promotional state editable from Manager Products.
- **Fields**:
  - `productId`
  - `badgeText`
  - `promoDescription`
  - `salePriceCents`
  - `isActive`
  - `startsAt`
  - `endsAt`
- **Validation rules**:
  - Promotional data may be absent entirely.
  - If `salePriceCents` is present, it must be greater than zero and less than or equal to the product's standard `priceCents`.
  - If both `startsAt` and `endsAt` are present, `startsAt` must be earlier than `endsAt`.

## ProductListPage

- **Purpose**: Represents a paginated manager response for products.
- **Fields**:
  - `items`: List of `ProductRecord` summaries.
  - `page`: 1-based current page.
  - `pageSize`: Fixed value of 20.
  - `totalItems`
  - `totalPages`
  - `hasPreviousPage`
  - `hasNextPage`
- **Validation rules**:
  - `pageSize` must always equal 20.
  - `items.length` must be less than or equal to 20.

## OrderRecord

- **Purpose**: Represents a manager-visible customer order.
- **Fields**:
  - `id`
  - `orderNumber`
  - `customerName`
  - `customerEmail`
  - `customerPhone`
  - `deliveryNotes`
  - `subtotalCents`
  - `status`
  - `createdAt`
  - `items`: List of `OrderItem`
- **Validation rules**:
  - `status` must be one of `pending`, `sold`, or `canceled`.
  - `subtotalCents` must equal the sum of related order-item totals.
- **State transitions**:
  - New checkout order -> `pending`
  - `pending -> sold`
  - `pending -> canceled`
  - `sold` and `canceled` are terminal manager states for this feature.

## OrderItem

- **Purpose**: Represents a single purchased product inside an order detail view.
- **Fields**:
  - `id`
  - `orderId`
  - `productId`
  - `productName`
  - `quantity`
  - `unitPriceCents`
  - `lineTotalCents`
- **Validation rules**:
  - `quantity` must be at least 1.
  - `lineTotalCents` must equal `quantity * unitPriceCents`.

## OrderListPage

- **Purpose**: Represents a paginated manager response for orders.
- **Fields**:
  - `items`: List of `OrderRecord` summaries.
  - `page`: 1-based current page.
  - `pageSize`: Fixed value of 20.
  - `totalItems`
  - `totalPages`
  - `hasPreviousPage`
  - `hasNextPage`
- **Validation rules**:
  - `pageSize` must always equal 20.
  - `items.length` must be less than or equal to 20.

## SalesSummaryFilter

- **Purpose**: Defines the requested reporting window for the manager sales summary.
- **Fields**:
  - `startDate`
  - `endDate`
- **Validation rules**:
  - The default filter is the most recent 30 calendar days.
  - `startDate` must be on or before `endDate`.

## SalesSummaryPoint

- **Purpose**: Represents one day in the manager sales chart.
- **Fields**:
  - `date`
  - `soldOrderCount`
  - `soldRevenueCents`
  - `canceledOrderCount`
  - `canceledRevenueCents`
- **Validation rules**:
  - Every day in the requested range must appear exactly once, even when all values are zero.

## SalesSummarySnapshot

- **Purpose**: Represents the full reporting payload used by the dashboard summary.
- **Fields**:
  - `filter`: `SalesSummaryFilter`
  - `points`: Ordered list of `SalesSummaryPoint`
  - `totals`: Aggregate sold and canceled counts and revenue across the selected range
- **Validation rules**:
  - `points` must be sorted ascending by date.
  - `totals` must equal the sum of the included daily points.