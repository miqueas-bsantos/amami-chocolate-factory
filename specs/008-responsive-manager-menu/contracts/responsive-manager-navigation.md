# UI Contract: Responsive Manager Navigation

## Purpose

Define the visible navigation behavior for the authenticated manager shell across compact and expanded layouts.

## Shared Destination Source

- The manager shell exposes a single ordered list of manager destinations.
- Each destination has a label, route path, and optional supporting description.
- Desktop and compact navigation presentations must consume the same destination list.

## Expanded Layout Contract

- The manager shell shows a persistent left navigation area.
- The active destination is visually distinct.
- Navigation is available without opening an additional control.

## Compact Layout Contract

- The persistent left navigation area is replaced by an app-bar-triggered navigation control.
- Activating the control opens a menu listing the same manager destinations exposed in the expanded layout.
- Selecting a destination closes the menu and navigates to the selected manager page.
- Dismissing the menu without selection leaves the current manager page unchanged.

## Transition Contract

- Only one navigation presentation is visible at a time.
- If the compact menu is open and the viewport changes to the expanded layout, the compact menu closes.
- Changing between compact and expanded layouts does not change the current manager route.
- The active destination remains identifiable after a viewport change.

## Accessibility Contract

- The compact navigation control is keyboard reachable.
- The compact menu exposes destination labels clearly enough for assistive technologies.
- Menu dismissal is possible without selecting a destination.
