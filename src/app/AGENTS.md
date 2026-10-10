# app layer

Wires the application together. It is the only layer that knows every other layer.

- `main.tsx`: reads the runtime config, creates the logger, starts MSW when enabled, renders `App`, and reports Web Vitals.
- `app.tsx`: `AppProviders` plus `RouterProvider`. Tests render it with a memory history and fake dependencies.
- `composition/`: the composition root. `createDependencies()` binds ports to adapters. Add each new repository to `AppDependencies` and `AppProviders`.
- `router/`: code-based TanStack Router routes. Pages come from `@/pages/*`. Load pages that are not needed on first paint with `lazyRouteComponent`.
- `layouts/`: the root layout, route error component, and devtools (development only).
- `styles/`: design tokens and global CSS. This is the only place where raw color and size values are allowed.

Business logic does not belong here. If a component here grows logic, move the logic to a feature or an entity.
