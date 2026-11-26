# Testing

## Unit and component tests

Tests live in `tests/` and run with Vitest in happy-dom. A unit test mirrors the path of the code under test: `src/entities/note/model/queries.ts` is tested in `tests/unit/entities/note/model/queries.test.tsx`. Script tests are in `tests/scripts`, shared helpers in `tests/support` (imported as `@tests/support`), and Playwright specs in `tests/e2e`. Unit tests may import slice internals.

- The order is shuffled on every run. Mocks, stubbed globals, and environment variables are restored after each test.
- Unexpected `console.warn` and `console.error` calls fail the test (`tests/support/setup.ts`).
- MSW runs for all tests and fails on any request without a handler, so tests never reach the network. Add handlers per test with `server.use(...)`.
- Coverage uses V8, with 90% thresholds for lines, branches, functions, and statements. Generated code, the browser mock worker, and entry points are excluded.
- React Compiler is disabled in tests, because its memoization adds branches that distort coverage. ESLint still checks the compiler rules.

Test helpers:

| Helper                                            | Import from           | Purpose                                            |
| ------------------------------------------------- | --------------------- | -------------------------------------------------- |
| `createQueryWrapper()`, `createTestQueryClient()` | `@tests/support`      | Query client without retries                       |
| `server`                                          | `@tests/support`      | The MSW server                                     |
| `createHandlers(db)`, `createNotesDb()`           | `@/shared/mocks`      | Mock implementation of the API contract            |
| `createFakeNoteRepository()`                      | `@tests/support/note` | In-memory `NoteRepository`                         |
| `describeNoteRepositoryContract()`                | `@tests/support/note` | Behavior every `NoteRepository` adapter must share |

Test components by role and accessible name (`getByRole('button', { name: 'Add note' })`). Do not test them by class names or test IDs. Use the in-memory fake for a port. Use MSW when the HTTP adapter itself is under test.

## End-to-end tests

Playwright runs `tests/e2e/*.spec.ts` in Chromium against the production bundle served by `vite preview`, with the API mocked by MSW. Preview sends the production security headers, read from the nginx snippet by `scripts/security-headers.ts`. Every test fails on browser console errors and uncaught exceptions, which include CSP violations. `@axe-core/playwright` checks pages for WCAG 2.2 AA violations. A test that expects a browser error lists it with `test.use({ allowedBrowserErrors: [/pattern/] })`.

CI also runs the suite against the production image started with `APP_ENABLE_MOCKS=true`, after curl checks of `/config.js`, cache headers, the CSP, and the `/api/` 404.

```bash
pnpm exec playwright install chromium   # once
pnpm test:e2e
E2E_BASE_URL=http://localhost:8080 pnpm test:e2e   # against a running container with APP_ENABLE_MOCKS=true
```
