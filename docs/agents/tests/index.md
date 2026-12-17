# tests

Unit, script, and E2E tests. Details: [docs/testing.md](../../testing.md).

- Unit tests live in `tests/unit/` at the path of the code under test (`tests/unit/entities/note/model/queries.test.tsx`), script tests in `tests/scripts/`, Playwright specs in `tests/e2e/`. Unit tests import code through `@/…`, internals included; production code never imports `tests/`.
- Shared helpers, per-entity fakes, and port contracts are in `tests/support/` (`@tests/support`, `@tests/support/<entity>`).
- Query by role and accessible name. Use the in-memory fake for ports, and MSW (`server.use(...createHandlers(db))`) when the HTTP adapter is under test. Unhandled requests and unexpected `console.warn`/`console.error` calls fail tests.
- Do not depend on shared mutable state; reset stores and storage in `afterEach`.
- A new adapter for a port must pass that port's `describe<Port>Contract()`.
- E2E specs import `test` from `tests/e2e/fixtures.ts`, which fails a test on browser console errors. Run `pnpm test:e2e` after changing routes, pages, the build, or `index.html`.
- Coverage thresholds are 90%; never lower them.

## Decisions

- Tests run in random order, so hidden dependencies between tests fail early.
- React Compiler is disabled in tests, because its memoization adds branches that distort coverage. ESLint still checks the compiler rules.
