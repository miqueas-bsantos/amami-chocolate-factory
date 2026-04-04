# Amami Chocolate Factory Constitution

## Core Principles

### I. Static-First
The platform may use a split frontend and backend architecture when the feature requires dynamic product, cart, catalog, or authenticated admin behavior. Frontend experiences must remain deployable independently, and backend services must stay narrowly scoped to supporting customer-facing shopping flows or authenticated internal admin access control required by approved features.

### II. Simplicity
Keep the stack minimal. Use React for the frontend and only introduce backend services, build tooling, or extra dependencies when they directly support required product behavior. Avoid unnecessary abstractions.

### III. Accessibility & Performance
Pages must be semantic, accessible (WCAG 2.1 AA), and fast-loading. Optimize images, minimize assets, and ensure the site works without JavaScript where possible.

## Technology Stack

- **Markup**: HTML5
- **Styling**: CSS or Tailwind when it clearly improves implementation speed or consistency
- **Frontend**: React
- **Backend**: FastAPI when server-side product and cart workflows are required
- **Data**: SQLite for local development and simple persistent catalog data
- **Caching**: Browser-local caching for cart and catalog responsiveness
- **Hosting**: Frontend and backend may be deployed together or separately as long as the customer experience remains responsive and maintainable
- **Build step**: Allowed when required by the chosen frontend or backend tooling

## Governance

This constitution is the source of truth for project decisions. Changes require updating this document first.

**Version**: 1.1.0 | **Ratified**: 2026-04-02 | **Last Amended**: 2026-04-03
