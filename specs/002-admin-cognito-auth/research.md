# Research: Admin Authentication And Protected Pages

## Decision: Use AWS Amplify Auth on the React frontend for Cognito sign-in and password recovery

**Rationale**: Amplify Auth supports Cognito email/password login, session persistence, and forgot-password flows without routing credentials through FastAPI. It fits the current React Router and MUI-based frontend without forcing a hosted UI or a custom server-side auth proxy.

**Alternatives considered**:
- Build a custom backend login endpoint: rejected because it would unnecessarily proxy passwords through the app backend.
- Use Cognito Hosted UI only: rejected because the feature needs custom admin pages and a branded in-app flow.
- Use a lower-level Cognito JavaScript SDK directly: rejected because it adds more ceremony for equivalent functionality.

## Decision: Verify Cognito bearer tokens in FastAPI using JWKS-backed local validation

**Rationale**: FastAPI should enforce admin authorization itself on protected admin APIs. Local JWT verification against Cognito JWKS avoids building a backend session store and keeps the backend stateless while still blocking unauthorized access reliably.

**Alternatives considered**:
- Trust frontend auth state only: rejected because it does not secure server-side admin APIs.
- Create backend-issued cookie sessions: rejected because it adds avoidable complexity for the current split SPA/API architecture.
- Call Cognito introspection-like services on every request: rejected because local verification is simpler and faster for this use case.

## Decision: Separate public client configuration from secrets and avoid Cognito client secrets in the SPA

**Rationale**: Cognito region, user pool ID, and public app client ID are safe to expose to the frontend as runtime configuration. Sensitive values must stay in secure deployment configuration, and the SPA must use a public Cognito app client without a secret.

**Alternatives considered**:
- Embed provider values directly in committed frontend code: rejected because configuration should remain environment-driven.
- Use a Cognito app client with a secret in the browser: rejected because browser clients cannot safely keep secrets.
- Store auth settings in SQLite: rejected because deployment configuration does not belong in application data storage.

## Decision: Use an AuthProvider plus route guard pattern with destination restoration

**Rationale**: A dedicated admin auth state layer keeps protected-route logic separate from storefront state. Route guards can redirect signed-out admins to login, preserve the intended destination, and restore it after successful authentication.

**Alternatives considered**:
- Guard routes with ad hoc checks inside each page: rejected because it duplicates session logic and is error-prone.
- Persist a manual authenticated flag in localStorage: rejected because frontend-only flags are not trustworthy for authorization.
- Re-fetch full auth state on every route without caching: rejected because it adds unnecessary latency to normal admin navigation.

## Decision: Keep the app-owned API surface minimal with a protected `/api/admin/me` endpoint

**Rationale**: Cognito should own login, password recovery, and token refresh. The application should expose only what it needs to normalize the current admin identity and secure future admin APIs.

**Alternatives considered**:
- Add app-owned login and forgot-password endpoints: rejected because Cognito already provides those flows.
- Skip a normalized identity endpoint entirely: rejected because the frontend still benefits from a stable, app-specific source of role and access information.
- Add admin business APIs now: rejected because they are outside this spec and should be planned separately.