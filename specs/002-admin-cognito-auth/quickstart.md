# Quickstart: Admin Authentication And Protected Pages

## 1. Prepare secure configuration

Provide Cognito configuration through environment variables or your deployment secret manager. Missing or invalid admin auth configuration should result in a safe admin-auth-unavailable state instead of exposing provider details in the UI.

### Frontend public runtime configuration

These values are safe to expose to the browser and should come from environment configuration, not hard-coded source files.

```env
VITE_COGNITO_REGION=us-east-1
VITE_COGNITO_USER_POOL_ID=us-east-1_example
VITE_COGNITO_USER_POOL_CLIENT_ID=examplepublicclientid
VITE_ADMIN_GROUP_NAME=admin
```

### Backend configuration

These values should be supplied through backend environment configuration.

```env
COGNITO_REGION=us-east-1
COGNITO_USER_POOL_ID=us-east-1_example
COGNITO_USER_POOL_CLIENT_ID=examplepublicclientid
ADMIN_GROUP_NAME=admin
```

## 2. Install dependencies

Frontend additions expected for this feature:

```bash
npm install aws-amplify
npm install --save-dev vitest @testing-library/react @testing-library/user-event jsdom
```

Backend additions expected for this feature:

```bash
pip install PyJWT[crypto]
```

## 3. Implement the admin auth layers

- Add a frontend `AuthProvider` to bootstrap Cognito session state.
- Add a `RequireAdminRoute` guard to protect `/admin/*` routes.
- Ensure already authenticated admins are redirected away from the login screen and back to the admin landing page.
- Add admin pages for login, forgot password, and the protected admin landing page.
- Add a FastAPI authorization dependency that validates Cognito bearer tokens against JWKS and admin role/group membership.
- Add a protected `GET /api/admin/me` endpoint to normalize the current admin identity for the frontend.

## 4. Run locally

Backend:

```bash
python -m uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```

Frontend:

```bash
npm run dev -- --host 127.0.0.1 --port 5173
```

## 5. Verify the feature manually

1. Visit `/admin` or another protected admin route while signed out and confirm redirection to the login page.
2. Sign in with a valid Cognito-backed admin account and confirm arrival at the protected admin landing page.
3. Refresh the page and confirm the session is restored without exposing secrets in the UI.
4. Trigger the forgot password flow and complete a password reset with a valid verification code.
5. Sign out and confirm protected admin routes are blocked again.

## 6. Verify the feature automatically

Backend:

```bash
pytest backend/tests/test_admin_auth.py
```

Frontend:

```bash
vitest run
```

## 7. Secret handling rules

- Do not commit `.env` files with real Cognito values.
- Do not use a Cognito client secret in the browser application.
- Do not expose provider secrets, internal errors, or sensitive infrastructure details in admin-facing messages.