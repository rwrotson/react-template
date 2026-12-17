# src

Application code, organized by Feature-Sliced Design with ports and adapters. Details: [docs/architecture.md](../../architecture.md). Each layer has its own page: run `pnpm agent:docs src/<layer>`.

- Layers, from top to bottom: `app` → `pages` → `widgets` → `features` → `entities` → `shared`. A module imports only from lower layers, never from another slice in the same layer, and only through the slice's `index.ts` (`@/entities/note`, never `@/entities/note/model/note`). Inside a slice, use relative imports.
- Entities own the domain types and a repository port (`model/`) and an HTTP adapter (`api/`). Features and widgets read the port through context (`useNoteRepository()`). `app/composition/dependencies.ts` is the composition root.
- Only `shared/api` touches the generated SDK. Only `app` and `pages` import the router. Only `model` segments import Zustand. Only `shared/mocks`, `shared/mock-worker`, and tests import MSW. ESLint enforces each of these rules.
- Server state lives in TanStack Query: query options in `entities/*/model`, mutations in `features/*/model`, invalidated through query keys. URL state lives in the router. Zustand is only for client-only state.
- A `.tsx` module exports only components (and types); put hooks, contexts, and helpers in `.ts` files (`use-toast.ts`, `repository-context.ts`). ESLint (`react-refresh`) enforces this.
- Styles are CSS Modules next to the component, using tokens from `src/app/styles/tokens.css`. Accessible behavior comes from Base UI primitives in `shared/ui`.
- To add code, use the `add-slice` skill (`pnpm gen` first), then follow "Adding code" in [docs/architecture.md](../../architecture.md#adding-code). Register routes in `app/router/router.tsx`.

## Logging and errors

- Use the `Logger` port (`useLogger()` in components, injected elsewhere). `no-console` is an error outside the logger.
- Throw domain errors (`NoteNotFoundError`) from adapters. Show failures with `ErrorState`; route render errors reach `RouteError`.
- Components receive configuration through dependencies, never by reading globals.

## Decisions

- `.tsx` modules export only components so Fast Refresh keeps component state during development.
- Do not copy server data into Zustand: TanStack Query is the single cache, invalidated by query keys.
