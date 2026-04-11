# Implementation Plan: Responsive Manager Menu

**Branch**: `[008-responsive-manager-menu]` | **Date**: 2026-04-10 | **Spec**: [specs/008-responsive-manager-menu/spec.md](specs/008-responsive-manager-menu/spec.md)
**Input**: Feature specification from `/specs/008-responsive-manager-menu/spec.md`

## Summary

Adapt the authenticated manager navigation so compact viewports replace the persistent left sidebar with an app-bar-triggered menu while larger screens keep the existing sidebar workflow. The implementation will stay frontend-only, centralize manager navigation metadata so desktop and compact navigation remain synchronized, and ensure responsive transitions close stale menu state without losing the current manager page.

## Technical Context

**Language/Version**: JavaScript ES2023 on React 18.3 frontend; Python 3.14 on FastAPI backend  
**Primary Dependencies**: React Router, MUI, existing admin auth context and protected-route flow  
**Storage**: N/A for this feature; existing SQLite backend remains unchanged  
**Testing**: Vitest and React Testing Library for responsive navigation behavior; existing pytest coverage remains unchanged unless a regression surfaces  
**Target Platform**: Browser-based admin SPA across desktop and compact mobile/tablet viewports  
**Project Type**: Split web application with React frontend and FastAPI backend  
**Performance Goals**: Navigation switch between desktop and compact layouts should feel immediate on viewport change; compact menu open and route selection should complete without noticeable UI lag; no additional network requests required for navigation presentation changes  
**Constraints**: Preserve existing authenticated manager routes and labels; keep navigation accessible by keyboard and screen reader; avoid adding heavy dependencies for responsive behavior; show only one navigation pattern at a time; preserve current route during viewport transitions  
**Scale/Scope**: One admin shell layout, one shared manager navigation source, compact menu state handling, and focused frontend regression coverage for orders, products, and any existing manager destinations currently exposed in the shared navigation

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Principle I - Static-First**: Pass. The feature is contained to the authenticated admin frontend shell and does not expand backend scope.
- **Principle II - Simplicity**: Pass. The design reuses React Router and MUI responsiveness primitives instead of adding a new navigation or state-management dependency.
- **Principle III - Accessibility & Performance**: Pass. The compact menu can be implemented with semantic MUI app-bar/menu components, preserve keyboard navigation, and avoid extra data fetches.
- **Post-Design Recheck**: Pass. Phase 1 design remains bounded to frontend layout, route awareness, and responsive state transitions.

## Project Structure

### Documentation (this feature)

```text
specs/008-responsive-manager-menu/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── responsive-manager-navigation.md
└── tasks.md
```

### Source Code (repository root)

```text
frontend/
├── src/
│   ├── App.jsx
│   ├── admin/
│   │   ├── AdminLayout.jsx
│   │   ├── AdminOrdersPage.jsx
│   │   ├── AdminProductsPage.jsx
│   │   ├── AdminPromotionsPage.jsx
│   │   └── components/
│   │       └── ManagerSidebar.jsx
│   ├── auth/
│   │   ├── AuthProvider.jsx
│   │   └── RequireAdminRoute.jsx
│   └── tests/
│       ├── auth/
│       └── admin/
└── package.json

backend/
├── app/
│   ├── main.py
│   └── admin/
└── tests/
```

**Structure Decision**: Keep the existing split web application layout and implement the feature entirely in the frontend admin shell. Extend `frontend/src/admin/AdminLayout.jsx` to own responsive navigation presentation, extract or centralize shared manager navigation metadata used by both the sidebar and compact menu, and add focused frontend tests under `frontend/src/tests/admin`.

## Complexity Tracking

No constitution violations require justification for this feature.

