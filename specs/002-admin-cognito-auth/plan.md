# Implementation Plan: Admin Authentication And Protected Pages

**Branch**: `[002-admin-cognito-auth]` | **Date**: 2026-04-03 | **Spec**: [specs/002-admin-cognito-auth/spec.md](specs/002-admin-cognito-auth/spec.md)
**Input**: Feature specification from `/specs/002-admin-cognito-auth/spec.md`

## Summary

Add a protected admin authentication layer to the existing React and FastAPI application using AWS Cognito for admin sign-in and password recovery. The frontend will use Cognito directly for email/password and forgot-password flows, while FastAPI will verify Cognito-backed bearer tokens for protected admin APIs and route access checks. Secrets remain outside source control, and the implementation stays limited to auth, session handling, and a protected admin landing page.

## Technical Context

**Language/Version**: JavaScript ES2023 on React 18.3 frontend; Python 3.14 on FastAPI backend  
**Primary Dependencies**: React Router, MUI, AWS Amplify Auth for Cognito integration, FastAPI, PyJWT or equivalent JWKS-capable JWT verifier  
**Storage**: Cognito-managed authentication state plus existing SQLite application data; no auth secrets persisted in SQLite  
**Testing**: pytest and httpx for backend auth guard behavior; Vitest and React Testing Library for frontend auth flows and route guards  
**Target Platform**: Browser-based admin SPA plus FastAPI API running in local development and managed deployment environments  
**Project Type**: Web application with React frontend and FastAPI backend  
**Performance Goals**: Admin route bootstrap decision in under 500 ms on warm sessions; successful sign-in path to admin landing page in under 60 seconds for first-time task completion  
**Constraints**: No Cognito client secret in the SPA; secrets and provider settings must come from secure environment configuration; protected routes must block unauthenticated access 100% of the time; existing storefront functionality must remain unaffected  
**Scale/Scope**: One admin login page, one forgot-password flow, one protected admin landing page, one backend admin identity introspection endpoint (`GET /api/admin/me`), and shared auth guard infrastructure for future admin pages

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Principle I - Architecture Scope**: Conditional pass. The current constitution allows a split frontend/backend architecture but still frames backend services around customer-facing shopping flows. This feature introduces narrowly scoped internal admin support services, so implementation should begin only after acknowledging this governance exception or amending the constitution accordingly.
- **Principle II - Simplicity**: Pass. The plan uses the existing React and FastAPI stack, delegates credential handling to Cognito, and avoids building a custom auth proxy or server-side password flow.
- **Principle III - Accessibility & Performance**: Pass. Login, recovery, and protected-route states remain semantic, keyboard accessible, and fast-loading with lightweight bootstrap checks.
- **Post-Design Recheck**: Still a conditional pass. The design keeps backend additions limited to token verification and normalized admin identity responses, which is the smallest defensible extension for admin access control.

## Project Structure

### Documentation (this feature)

```text
specs/002-admin-cognito-auth/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── admin-auth.openapi.yaml
└── tasks.md
```

### Source Code (repository root)

```text
backend/
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── database.py
│   ├── schemas.py
│   ├── seed.py
│   ├── auth/
│   │   ├── config.py
│   │   ├── jwks.py
│   │   └── dependencies.py
│   └── admin/
│       └── routes.py
└── tests/
    ├── test_app.py
    └── test_admin_auth.py

frontend/
├── src/
│   ├── App.jsx
│   ├── api.js
│   ├── theme.js
│   ├── components/
│   ├── hooks/
│   ├── auth/
│   │   ├── AuthProvider.jsx
│   │   ├── RequireAdminRoute.jsx
│   │   ├── cognito.js
│   │   └── authFetch.js
│   ├── admin/
│   │   ├── AdminLayout.jsx
│   │   ├── AdminLoginPage.jsx
│   │   ├── ForgotPasswordPage.jsx
│   │   └── AdminHomePage.jsx
│   └── tests/
│       ├── auth/
│       └── admin/
└── package.json
```

**Structure Decision**: Keep the existing split web application layout. Add isolated `auth` and `admin` modules to both frontend and backend so admin authentication can be implemented without tangling with the storefront cart, catalog, and checkout code paths already in place.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Backend scope expands beyond customer-facing shopping flows | Admin route protection and authorization must be enforced server-side for a secure internal area | A frontend-only guard would not provide trustworthy authorization for future admin APIs |
