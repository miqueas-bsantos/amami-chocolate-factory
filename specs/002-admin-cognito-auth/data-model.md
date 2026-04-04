# Data Model: Admin Authentication And Protected Pages

## AdminUserProfile

- **Purpose**: Represents the normalized identity of an authenticated admin user inside the application.
- **Fields**:
  - `subject`: Stable identity-provider user identifier.
  - `email`: Admin login email.
  - `displayName`: Optional human-readable name if available from provider claims.
  - `roles`: Effective admin role list derived from Cognito groups or claims.
  - `isAdmin`: Boolean authorization flag used by route guards and backend dependencies.
- **Validation rules**:
  - `email` must be present and valid for any authenticated admin session.
  - `roles` must contain the configured admin role or group for protected admin access.

## AdminSession

- **Purpose**: Captures the authenticated access state for the current admin browser session.
- **Fields**:
  - `status`: One of `loading`, `authenticated`, `signed-out`, `expired`, or `error`.
  - `accessToken`: Short-lived bearer token used for protected admin API calls.
  - `expiresAt`: Expiration timestamp for the current access state.
  - `redirectPath`: Intended protected route captured before login.
  - `user`: Associated `AdminUserProfile` when authenticated.
- **Validation rules**:
  - `accessToken` must never be treated as valid after `expiresAt`.
  - `user` must be absent when `status` is `signed-out`.
- **State transitions**:
  - `loading -> authenticated`
  - `loading -> signed-out`
  - `authenticated -> expired`
  - `authenticated -> signed-out`
  - `expired -> authenticated` after successful refresh or re-login

## PasswordRecoveryState

- **Purpose**: Tracks the in-progress forgot-password journey.
- **Fields**:
  - `email`: Account email used to initiate recovery.
  - `status`: One of `idle`, `requested`, `verifying`, `completed`, or `error`.
  - `codeSent`: Boolean indicating that the reset challenge was issued.
  - `errorMessage`: Safe user-facing recovery error when present.
- **Validation rules**:
  - Recovery cannot progress without an email value.
  - Reset completion requires a valid verification step and a valid new password.

## AdminAuthConfig

- **Purpose**: Public runtime configuration needed by the admin frontend to initialize Cognito integration.
- **Fields**:
  - `region`
  - `userPoolId`
  - `userPoolClientId`
  - `adminGroupName`
- **Validation rules**:
  - Public identifiers must be present before admin login UI becomes interactive.
  - No secret values may appear in this model.

## ProtectedAdminRoute

- **Purpose**: Represents a route entry that requires authenticated admin access.
- **Fields**:
  - `path`
  - `title`
  - `requiresAdmin`
  - `fallbackPath`
- **Validation rules**:
  - Any route marked `requiresAdmin=true` must be gated by both frontend route guards and backend authorization for its data dependencies.