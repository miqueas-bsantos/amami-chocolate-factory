# Quickstart: Responsive Manager Menu

## 1. Prerequisites

- Use the existing authenticated admin manager area introduced by prior manager dashboard features.
- Ensure the frontend development workflow is available so viewport changes and admin navigation can be exercised locally.
- No backend schema, API, or seed-data changes are required for this feature.

## 2. Update the manager shell

- Refactor the manager navigation so desktop and compact layouts consume the same destination metadata.
- Keep the left sidebar for expanded layouts.
- Replace the sidebar with an app-bar-triggered compact menu on short or narrow screens.
- Ensure compact menu state closes on navigation and when the layout expands.

## 3. Run locally

Backend:

```bash
python -m uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```

Frontend:

```bash
npm run dev -- --host 127.0.0.1 --port 5173
```

## 4. Verify manually

1. Sign in as an admin on a desktop-sized viewport and confirm the left sidebar remains visible.
2. Confirm the current manager destination is visibly active in the sidebar.
3. Shrink the viewport to a compact layout and confirm the sidebar is replaced by an app-bar navigation control.
4. Open the compact navigation control and confirm all current manager destinations appear.
5. Select a destination from the compact menu and confirm the route changes and the menu closes.
6. Open the compact menu, then resize back to a desktop layout and confirm the menu closes while the current route remains unchanged.
7. Refresh a direct manager URL on a compact viewport and confirm the correct destination is still marked active in the compact navigation flow.

## 5. Verify automatically

Frontend:

```bash
npm test
```

Suggested focused coverage:

```bash
npm run test:admin
```

## 6. Regression focus

- Existing manager destinations and labels must stay consistent across desktop and compact navigation.
- Manager content pages must retain available width on compact screens.
- Compact menu open and close behavior must not leave overlays stuck after navigation or resize.