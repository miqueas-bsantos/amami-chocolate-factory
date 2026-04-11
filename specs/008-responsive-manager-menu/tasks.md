# Tasks: Responsive Manager Menu

**Input**: Design documents from `/specs/008-responsive-manager-menu/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, quickstart.md, contracts/responsive-manager-navigation.md

**Tests**: Automated frontend coverage is required because the spec and quickstart call for verified compact navigation behavior, desktop navigation regression protection, and safe viewport transitions.

**Organization**: Tasks are ordered by dependency and grouped into setup, foundation, then one phase per user story so each responsive navigation outcome can be implemented and validated independently.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Prepare focused frontend verification support for responsive manager navigation work.

### Setup

- [x] T001 [P] Confirm focused admin navigation test commands cover responsive manager navigation scenarios in `frontend/package.json`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Establish the shared navigation source and shell scaffolding that every responsive navigation story depends on.

**⚠️ CRITICAL**: No user story work should begin until this phase is complete.

### Frontend

- [x] T002 Create shared manager destination metadata and active-route helpers in `frontend/src/admin/managerNavigation.js`
- [x] T003 [P] Refactor the desktop sidebar to consume the shared manager navigation source in `frontend/src/admin/components/ManagerSidebar.jsx`
- [x] T004 [P] Add viewport-aware manager shell scaffolding for compact versus expanded navigation presentation in `frontend/src/admin/AdminLayout.jsx`

**Checkpoint**: The manager shell has a single navigation source and can switch presentation modes without changing route structure.

---

## Phase 3: User Story 1 - Access Manager Navigation On Small Screens (Priority: P1) 🎯 MVP

**Goal**: Replace the persistent sidebar with an app-bar-triggered compact navigation control on small screens and allow admins to reach manager destinations from that menu.

**Independent Test**: Open the manager area on a compact viewport, verify the sidebar is replaced by an app-bar navigation control, open the menu, and navigate to the available manager pages.

### Tests for User Story 1

- [x] T005 [P] [US1] Add compact viewport navigation interaction coverage in `frontend/src/tests/admin/AdminRouting.test.jsx`

### Frontend for User Story 1

- [x] T006 [P] [US1] Create the compact manager navigation menu component in `frontend/src/admin/components/ManagerCompactNavigation.jsx`
- [x] T007 [US1] Render the compact app-bar navigation instead of the sidebar on compact layouts in `frontend/src/admin/AdminLayout.jsx`
- [x] T008 [US1] Wire compact destination selection and close-on-navigation behavior in `frontend/src/admin/AdminLayout.jsx` and `frontend/src/admin/components/ManagerCompactNavigation.jsx`

**Checkpoint**: Compact-screen admins can open a navigation menu from the app bar and reach manager destinations without the sidebar consuming the layout.

---

## Phase 4: User Story 2 - Keep Desktop Navigation Stable (Priority: P2)

**Goal**: Preserve the existing desktop sidebar workflow and active-destination clarity while sharing navigation metadata with the compact menu.

**Independent Test**: Open the manager area on a desktop-sized viewport, confirm the left sidebar remains visible, and verify the current manager destination is still clearly highlighted.

### Tests for User Story 2

- [x] T009 [P] [US2] Add desktop sidebar regression coverage for persistent navigation and active-state behavior in `frontend/src/tests/admin/AdminRouting.test.jsx`

### Frontend for User Story 2

- [x] T010 [P] [US2] Limit sidebar-specific layout styling to expanded screens in `frontend/src/admin/components/ManagerSidebar.jsx`
- [x] T011 [US2] Preserve active-destination rendering from shared navigation metadata in `frontend/src/admin/components/ManagerSidebar.jsx` and `frontend/src/admin/managerNavigation.js`
- [x] T012 [US2] Adjust the admin shell layout so expanded screens retain the sidebar while compact layouts prioritize content width in `frontend/src/admin/AdminLayout.jsx`

**Checkpoint**: Desktop manager navigation remains familiar and visually stable after the responsive refactor.

---

## Phase 5: User Story 3 - Recover Gracefully From Viewport Changes (Priority: P3)

**Goal**: Ensure responsive transitions close stale compact menu state and preserve the current manager page and active destination during viewport changes.

**Independent Test**: Open the compact menu, resize between compact and expanded layouts, and confirm the active manager page stays intact while only the correct navigation pattern remains visible.

### Tests for User Story 3

- [x] T013 [P] [US3] Add viewport transition and stale-menu cleanup coverage in `frontend/src/tests/admin/AdminRouting.test.jsx`

### Frontend for User Story 3

- [x] T014 [US3] Close the compact menu on viewport expansion and route changes in `frontend/src/admin/AdminLayout.jsx`
- [x] T015 [US3] Keep the active manager destination derivation stable across responsive transitions in `frontend/src/admin/AdminLayout.jsx` and `frontend/src/admin/managerNavigation.js`
- [x] T016 [US3] Add dismiss-without-navigation and accessibility labeling behavior to the compact menu in `frontend/src/admin/components/ManagerCompactNavigation.jsx`

**Checkpoint**: Responsive transitions no longer leave stale menu overlays or ambiguous navigation state.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Finish verification and documentation that span all responsive navigation stories.

### Validation

- [x] T017 [P] Reconcile manual verification and regression notes for responsive manager navigation in `specs/008-responsive-manager-menu/quickstart.md`
- [x] T018 [P] Run focused frontend responsive navigation coverage in `frontend/src/tests/admin/AdminRouting.test.jsx`
- [x] T019 [P] Run related manager auth and navigation regression coverage in `frontend/src/tests/auth/AdminAuthFlow.test.jsx` and `frontend/src/tests/admin/AdminRouting.test.jsx`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1: Setup**: Starts immediately and prepares focused frontend verification support.
- **Phase 2: Foundational**: Depends on Phase 1 and blocks all story work because every story depends on one shared navigation source and responsive shell scaffolding.
- **Phase 3: User Story 1**: Depends on Phase 2 and delivers the MVP compact navigation flow.
- **Phase 4: User Story 2**: Depends on Phase 2 and hardens the expanded desktop experience after the shared navigation refactor.
- **Phase 5: User Story 3**: Depends on Phase 2 and extends the compact navigation implementation with safe transition handling.
- **Phase 6: Polish**: Depends on completion of the desired user stories.

### User Story Dependencies

- **User Story 1 (P1)**: No story-level dependencies after the foundational phase.
- **User Story 2 (P2)**: Depends on the shared navigation source from Phase 2 and should be validated after the compact-navigation refactor from User Story 1.
- **User Story 3 (P3)**: Depends on User Story 1 because viewport-transition cleanup requires the compact navigation implementation to exist.

### Critical Dependency Chain

- `T002 -> T003/T004 -> T006/T007 -> T008 -> T014/T015`
- `T002 -> T003 -> T011`
- `T004 -> T007 -> T012 -> T014`

### Within Each User Story

- Write the story-specific frontend tests before implementation and confirm they fail against the missing behavior.
- Build shared UI components before wiring them into the page-level admin shell.
- Complete responsive state handling before polishing layout-specific styling.
- Finish validation after each story so compact and expanded layouts stay independently testable.

---

## Parallel Opportunities

- `T002`, `T003`, and `T004` can partially overlap after the shared navigation file shape is agreed, because the sidebar refactor and shell scaffolding touch separate files.
- In User Story 1, `T005` and `T006` can run in parallel.
- In User Story 2, `T009` and `T010` can run in parallel.
- In User Story 3, `T013` and `T016` can run in parallel.

---

## Parallel Example: User Story 1

```text
Task: "T005 [US1] Add compact viewport navigation interaction coverage in frontend/src/tests/admin/AdminRouting.test.jsx"
Task: "T006 [US1] Create the compact manager navigation menu component in frontend/src/admin/components/ManagerCompactNavigation.jsx"
```

## Parallel Example: User Story 2

```text
Task: "T009 [US2] Add desktop sidebar regression coverage for persistent navigation and active-state behavior in frontend/src/tests/admin/AdminRouting.test.jsx"
Task: "T010 [US2] Limit sidebar-specific layout styling to expanded screens in frontend/src/admin/components/ManagerSidebar.jsx"
```

## Parallel Example: User Story 3

```text
Task: "T013 [US3] Add viewport transition and stale-menu cleanup coverage in frontend/src/tests/admin/AdminRouting.test.jsx"
Task: "T016 [US3] Add dismiss-without-navigation and accessibility labeling behavior to the compact menu in frontend/src/admin/components/ManagerCompactNavigation.jsx"
```

---

## Implementation Strategy

### MVP First

1. Complete Phase 1 and Phase 2.
2. Complete User Story 1 to make the manager shell usable on compact screens.
3. Validate the compact app-bar menu independently before hardening desktop regression behavior and transition cleanup.

### Incremental Delivery

1. Deliver the shared navigation source and shell scaffolding first.
2. Add compact navigation behavior second and validate it as the MVP.
3. Reconfirm desktop sidebar stability third.
4. Finish viewport-transition cleanup and dismissal/accessibility behavior last.

### Suggested MVP Scope

- Phase 1
- Phase 2
- Phase 3 (User Story 1 only)

---

## Notes

- All tasks follow the required checklist format: checkbox, task ID, optional `[P]`, required story label for story phases, and exact file paths.
- The task plan stays frontend-only and does not introduce backend or schema work for this feature.