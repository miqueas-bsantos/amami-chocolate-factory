# Quickstart: Manager Dashboard And Admin Workflows

## 1. Prerequisites

- Use the existing admin authentication configuration described by the prior admin auth feature.
- Start from a database that includes the seeded storefront catalog and can accept schema updates for manager products, product images, and manager order lifecycle values.
- Ensure the backend environment includes `python-multipart` so FastAPI can register the manager image-upload route.
- Frontend verification commands require Node.js and npm to be available in `PATH`.

## 2. Extend the backend manager API

- Update SQLite schema creation to support product image metadata and product-owned promotional fields.
- Normalize manager order statuses so new checkout orders begin as `pending` and existing manager reads expose only `pending`, `sold`, or `canceled`.
- Serve uploaded manager product images from `/uploads/products/*` through the FastAPI app.
- To store uploaded manager product images in S3 instead of the local `backend/uploads` folder, set `AWS_S3_BUCKET_NAME` and optionally `AWS_S3_REGION`, `AWS_S3_KEY_PREFIX`, `AWS_S3_PUBLIC_BASE_URL`, `AWS_S3_ENDPOINT_URL`, and `AWS_S3_OBJECT_ACL` in `backend/.env`.
- S3 uploads use `boto3.resource("s3")` and rely on the standard AWS credential chain implicitly, such as environment variables like `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN`, shared AWS config files, or an attached IAM role.
- Expand the protected admin router with:
   - paginated products list
   - product creation
   - product update
   - product image upload
   - paginated order list
   - order detail lookup
   - order status update
   - sales summary by date range

## 3. Extend the frontend admin area

- Replace the current generic protected admin landing flow with a manager shell built around a left sidebar.
- Redirect successful admin login and `/admin` entry to `/admin/orders`.
- Add an Orders page with an overview table, details affordance, status controls, and the sales summary chart.
- Add a Products page with product registration, product editing, promotion editing, image upload, and a 20-item paginated product table.
- Keep all manager table pagination fixed to 20 items per page.

## 4. Run locally

Backend:

```bash
python -m uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```

Frontend:

```bash
npm run dev -- --host 127.0.0.1 --port 5173
```

## 5. Verify the manager flows manually

1. Sign in as an admin and confirm the first protected route is `/admin/orders`.
2. Confirm the left sidebar shows Manager Orders and Manager Products, and the active section updates when navigating.
3. Open Manager Orders and verify the overview table uses 20 rows per page when enough orders exist.
4. Update an order from `pending` to `sold` or `canceled` and confirm the table and detail view stay consistent.
5. Open the sales summary and confirm the default range is the last 30 days.
6. Apply a custom date range and confirm the chart and summary totals update.
7. Open Manager Products, create a product, upload one or more images, edit the product details and promo data, and confirm the record appears in the paginated list.

## 6. Verify automatically

Backend:

```bash
pytest backend/tests/test_admin_auth.py backend/tests/test_app.py
```

Frontend:

```bash
npm test
```

## 7. Regression focus

- Storefront homepage, product detail, cart, and checkout flows must continue to work unchanged.
- Admin auth guards must still block unauthenticated access and redirect authenticated admins into the manager area.
- Empty-state rendering must remain clear for product lists, order lists, and sales reporting ranges with no data.