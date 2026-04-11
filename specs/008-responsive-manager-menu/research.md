# Research: Responsive Manager Menu

## Decision: Replace the sidebar with an app-bar-triggered navigation menu on compact viewports

**Rationale**: The existing sidebar consumes too much horizontal space on small screens and currently degrades into a horizontal strip. Replacing it with an app-bar-triggered compact menu gives the content area more room while keeping manager navigation one interaction away.

**Alternatives considered**:
- Keep the sidebar and allow horizontal scrolling: rejected because it hides destinations, weakens discoverability, and wastes limited viewport space.
- Collapse the sidebar into icons only: rejected because the current manager destinations rely on readable labels and descriptions.
- Move navigation to a footer tab bar: rejected because the current manager information architecture is not limited to a small fixed set and may continue to grow.

## Decision: Centralize manager navigation items into shared metadata consumed by both desktop and compact navigation

**Rationale**: The current manager destinations are already shared UI concerns and may expand beyond the originally specified orders and products views. A single navigation definition prevents label drift, missed destinations, and route mismatches between sidebar and compact menu presentations.

**Alternatives considered**:
- Duplicate the list of destinations in separate desktop and mobile components: rejected because updates would be easy to miss and regress.
- Infer destinations directly from rendered routes at runtime: rejected because the existing route tree does not naturally expose the navigation labels and descriptions needed by the UI.
- Keep the current sidebar as the source of truth and bolt on a mobile wrapper: rejected because it keeps route metadata embedded in a presentation-specific component.

## Decision: Use MUI breakpoint handling plus route-aware state cleanup for menu transitions

**Rationale**: The project already uses MUI, so its breakpoint utilities and accessible menu primitives fit the existing stack. Closing the compact menu when the route changes or the viewport expands avoids stale overlays and satisfies the requirement that only one navigation pattern be visible at a time.

**Alternatives considered**:
- Manage breakpoints with a custom window resize listener only: rejected because it duplicates behavior already available through MUI and increases cleanup risk.
- Leave the compact menu open across route transitions: rejected because it obscures content and creates inconsistent navigation state.
- Force a layout remount on resize: rejected because it risks losing local UI state in the manager pages.

## Decision: Treat this as a frontend-only feature with a lightweight UI interaction contract instead of a backend API contract

**Rationale**: The feature changes navigation presentation and interaction only. There are no new network endpoints, data payloads, or backend workflows to define, but the expected responsive navigation states and transitions still benefit from a documented UI contract for implementation and testing.

**Alternatives considered**:
- Create an OpenAPI contract anyway: rejected because no API surface changes are involved.
- Skip contracts entirely: rejected because the planning workflow expects design artifacts for the exposed behavior, and a concise UI contract makes the responsive states explicit.
