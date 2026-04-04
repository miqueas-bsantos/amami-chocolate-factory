# Tasks: Admin Authentication And Protected Pages

**Input**: Design documents from `/specs/002-admin-cognito-auth/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/admin-auth.openapi.yaml, quickstart.md

**Tests**: Automated tests are required for protected-route access control, admin identity verification, redirect restoration, forgot-password flow state handling, and sign-out/session-expiration behavior because the plan and success criteria depend on verified auth enforcement.

**Organization**: Tasks are grouped by user story to enable independent implementation and validation.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Align governance, dependencies, and secure configuration for admin authentication.

- [ ] T001 Amend admin-service governance language in `.specify/memory/constitution.md`
- [ ] T002 [P] Add Cognito frontend dependency and auth-related scripts in `frontend/package.json`
- [ ] T003 [P] Add JWT verification dependency in `backend/requirements.txt`
- [ ] T004 Create secure admin auth configuration guidance in `specs/002-admin-cognito-auth/quickstart.md`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish reusable auth infrastructure that all admin user stories depend on.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [ ] T005 Create frontend Cognito bootstrap and runtime config loader in `frontend/src/auth/cognito.js`
- [ ] T006 Create shared admin auth provider and session state management in `frontend/src/auth/AuthProvider.jsx`
- [ ] T007 Create protected route guard with redirect restoration in `frontend/src/auth/RequireAdminRoute.jsx`
- [ ] T008 Create authenticated admin request helper in `frontend/src/auth/authFetch.js`
- [ ] T009 Create backend Cognito auth settings loader in `backend/app/auth/config.py`
- [ ] T009A Add backend startup validation for required admin auth configuration with non-secret error reporting in `backend/app/auth/config.py`
- [ ] T010 [P] Create JWKS retrieval and caching utility in `backend/app/auth/jwks.py`
- [ ] T011 Create FastAPI admin token verification dependency in `backend/app/auth/dependencies.py`
- [ ] T012 Create protected admin identity introspection route module in `backend/app/admin/routes.py`
- [ ] T013 Integrate admin auth routes and dependencies into `backend/app/main.py`
- [ ] T013A [P] Create backend auth guard tests for missing, invalid, and valid bearer tokens in `backend/tests/test_admin_auth.py`
- [ ] T014 Integrate auth provider and admin route tree into `frontend/src/App.jsx`
- [ ] T014A [P] Create frontend auth flow and route-guard tests in `frontend/src/tests/auth/AdminAuthFlow.test.jsx`

**Checkpoint**: Admin auth infrastructure exists and protected admin routes can be implemented independently.

---

## Phase 3: User Story 1 - Sign in to admin pages (Priority: P1) 🎯 MVP

**Goal**: Let authorized admins sign in with email and password and reach a protected admin landing page.

**Independent Test**: Open a protected admin route while signed out, get redirected to login, sign in with valid admin credentials, and confirm arrival at the protected admin home page.

### Implementation for User Story 1

- [ ] T015 [P] [US1] Create admin login page UI with email/password validation in `frontend/src/admin/AdminLoginPage.jsx`
- [ ] T016 [P] [US1] Create protected admin landing page shell in `frontend/src/admin/AdminHomePage.jsx`
- [ ] T017 [US1] Create admin layout with sign-out entry point in `frontend/src/admin/AdminLayout.jsx`
- [ ] T018 [US1] Connect login submission, error handling, and redirect restoration in `frontend/src/auth/AuthProvider.jsx`
- [ ] T018A [US1] Redirect already-authenticated admins away from the login page to the primary admin landing page in `frontend/src/auth/RequireAdminRoute.jsx`
- [ ] T019 [US1] Expose normalized authenticated admin identity from `GET /api/admin/me` in `backend/app/admin/routes.py`

**Checkpoint**: User Story 1 is functional and can be validated independently as the MVP.

---

## Phase 4: User Story 2 - Recover access through forgot password (Priority: P2)

**Goal**: Allow admins to recover access using the Cognito-backed forgot password flow.

**Independent Test**: Start at the admin login page, trigger forgot password, complete the reset flow with a valid verification step, and sign in successfully with the new password.

### Implementation for User Story 2

- [ ] T020 [P] [US2] Create forgot password request and reset page flow in `frontend/src/admin/ForgotPasswordPage.jsx`
- [ ] T021 [US2] Add password recovery state handling and safe reset messaging in `frontend/src/auth/AuthProvider.jsx`
- [ ] T021A [US2] Add safe configuration-failure state and non-sensitive operational messaging for invalid or missing identity-provider config in `frontend/src/auth/AuthProvider.jsx`
- [ ] T022 [US2] Link login and recovery flows, including return-to-login behavior, in `frontend/src/admin/AdminLoginPage.jsx`

**Checkpoint**: User Stories 1 and 2 both work independently, with recovery available from the login page.

---

## Phase 5: User Story 3 - Stay inside a protected admin session safely (Priority: P3)

**Goal**: Maintain valid admin sessions across protected pages and end access cleanly on sign-out or expiration.

**Independent Test**: Sign in, navigate between protected admin routes, refresh the page, sign out, and confirm that protected routes require authentication again.

### Implementation for User Story 3

- [ ] T023 [P] [US3] Add admin session bootstrap, refresh, and expiration handling in `frontend/src/auth/AuthProvider.jsx`
- [ ] T024 [US3] Enforce re-authentication and unauthorized handling in `frontend/src/auth/authFetch.js`
- [ ] T025 [US3] Add explicit sign-out flow and signed-out redirect behavior in `frontend/src/admin/AdminLayout.jsx`
- [ ] T026 [US3] Enforce backend admin authorization and 401/403 responses in `backend/app/auth/dependencies.py`
- [ ] T026A [US3] Add backend authorization regression tests for 401 and 403 behavior in `backend/tests/test_admin_auth.py`

**Checkpoint**: All three user stories are independently functional with protected-session handling in place.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Finish configuration, documentation, and end-to-end validation across all stories.

- [ ] T027 [P] Add admin auth environment variable examples and secret-handling notes in `frontend/.env.example`
- [ ] T028 [P] Add backend admin auth environment variable examples in `backend/.env.example`
- [ ] T029 Update admin auth contract and implementation notes in `specs/002-admin-cognito-auth/contracts/admin-auth.openapi.yaml`
- [ ] T030 Run quickstart validation and capture any required corrections in `specs/002-admin-cognito-auth/quickstart.md`
- [ ] T030A Run frontend and backend auth test suites and record results in `specs/002-admin-cognito-auth/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1: Setup**: No dependencies; starts immediately.
- **Phase 2: Foundational**: Depends on Phase 1; blocks all user stories.
- **Phase 3: User Story 1**: Depends on Phase 2; delivers the MVP.
- **Phase 4: User Story 2**: Depends on Phase 2 and integrates with the login foundation from User Story 1.
- **Phase 5: User Story 3**: Depends on Phase 2 and completes session protection around the login flow.
- **Phase 6: Polish**: Depends on all desired user stories being complete.

### User Story Dependencies

- **User Story 1 (P1)**: Starts after foundational auth infrastructure is complete.
- **User Story 2 (P2)**: Starts after foundational auth infrastructure is complete; reuses login/auth provider state.
- **User Story 3 (P3)**: Starts after foundational auth infrastructure is complete; hardens the authenticated experience created by User Story 1.

### Within Each User Story

- Build page-level UI before integrating route/state transitions.
- Complete frontend auth behavior before relying on backend-protected admin identity responses.
- Finish route protection and sign-out handling before closing the story.

---

## Parallel Opportunities

- `T002` and `T003` can run in parallel because they modify separate dependency manifests.
- `T010` can run in parallel with `T009` because JWKS caching logic is separate from config loading.
- `T015` and `T016` can run in parallel because login and admin landing UI live in separate files.
- `T027` and `T028` can run in parallel because frontend and backend environment examples are independent.

---

## Parallel Example: User Story 1

```text
Task: "T015 [US1] Create admin login page UI with email/password validation in frontend/src/admin/AdminLoginPage.jsx"
Task: "T016 [US1] Create protected admin landing page shell in frontend/src/admin/AdminHomePage.jsx"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1 and Phase 2.
2. Complete User Story 1.
3. Validate admin login, protected-route redirect, and admin landing page access.
4. Stop and review before expanding into recovery and session hardening.

### Incremental Delivery

1. Deliver protected admin sign-in first.
2. Add forgot password without changing the core protected-route behavior.
3. Add session refresh, expiration handling, and sign-out hardening last.

### Parallel Team Strategy

1. One developer completes backend auth dependencies while another completes frontend auth provider scaffolding during Phase 2.
2. After Phase 2, login page and admin landing page work can proceed in parallel.
3. Recovery and session hardening can be split across frontend and backend once the MVP login path is stable.

---

## Notes

- All tasks use exact project file paths from the current repo structure.
- User Story 1 is the recommended MVP scope.
- The constitution exception for internal admin backend services should be resolved before implementation begins.