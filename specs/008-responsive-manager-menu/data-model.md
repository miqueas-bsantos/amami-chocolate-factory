# Data Model: Responsive Manager Menu

## ManagerNavigationItem

- **Purpose**: Represents one destination exposed by the authenticated manager navigation.
- **Fields**:
  - `id`: Stable navigation identifier.
  - `label`: Human-readable destination name.
  - `description`: Supporting text shown where space allows.
  - `path`: Protected route destination.
  - `isActive`: Derived flag indicating whether the current route matches the destination.
- **Validation rules**:
  - `id` must be unique across manager destinations.
  - `path` must map to an existing protected admin route.
  - `label` must remain consistent between desktop and compact navigation patterns.

## NavigationPresentationState

- **Purpose**: Represents which navigation pattern is active for the current viewport.
- **Fields**:
  - `mode`: Either `sidebar` or `compact-menu`.
  - `breakpointName`: Human-readable breakpoint or compact-layout marker.
  - `showsPersistentNavigation`: Boolean indicating whether navigation is always visible.
- **Validation rules**:
  - Only one navigation `mode` may be active at a time.
  - `showsPersistentNavigation` must be `true` only when `mode` is `sidebar`.

## CompactMenuState

- **Purpose**: Tracks the interactive state of the app-bar-triggered navigation menu on compact screens.
- **Fields**:
  - `isOpen`: Boolean indicating whether the compact menu is visible.
  - `anchorReference`: The UI element used to position the menu.
  - `openedFromRoute`: Current manager route when the menu was opened.
- **Validation rules**:
  - `anchorReference` must be empty when `isOpen` is `false`.
  - The menu must close when a destination is selected or when the layout changes to `sidebar` mode.

## ManagerNavigationSession

- **Purpose**: Represents the current admin navigation context across viewport changes.
- **Fields**:
  - `currentPath`: The manager route currently displayed.
  - `presentation`: `NavigationPresentationState`.
  - `compactMenu`: `CompactMenuState`.
  - `availableDestinations`: Ordered list of `ManagerNavigationItem`.
- **Validation rules**:
  - `currentPath` must remain stable when the viewport changes.
  - `availableDestinations` must be the same source for both navigation patterns.
  - The active destination must be derivable from `currentPath` in every presentation mode.
