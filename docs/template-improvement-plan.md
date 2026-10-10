# Template Improvement Plan

This review covers the application, configuration, API example, generators, tests, documentation, Docker image, and CI. The working tree was clean when the review began. The notes example will remain a self-contained MSW demo; real backend integration requires an API implementing the full OpenAPI contract.

## P1: Correctness and deployment safety

### Harden runtime configuration

The dev server uses `JSON.stringify()` to render `/config.js`, while the container uses an `env | awk` pipeline. The container encoder handles quotes, backslashes, tabs, and `<`, but it can split values containing newlines and does not escape every JSON control character. It also inserts `APP_API_BASE_URL` directly into nginx's `connect-src` directive. The browser schema currently accepts any string for that value, and a missing `/config.js` silently falls back to defaults.

- Generate valid JSON for every `APP_*` value in the image, preserving the current key sorting and `<` escaping. Compare its output with `renderRuntimeConfig()` using representative special characters and control characters.
- Accept an empty `APP_API_BASE_URL` or an HTTP(S) origin without a path, query, or fragment. Reject invalid values before nginx renders its configuration and enforce the same rule in `src/shared/config/schema.ts`.
- Fail visibly when `/config.js` did not set `window.__APP_CONFIG__`, rather than starting with defaults. Update `.env.example`, README, and the generated configuration documentation for the new constraint.
- Add image smoke cases for malformed values and a browser case for a missing configuration script.

### Clarify the API example and production defaults

The MSW handlers implement list and delete operations that the linked `fastapi-template` does not yet support. The production image also has no `/api` proxy: with mocks disabled and an empty `APP_API_BASE_URL`, requests go to nginx rather than a backend.

- Keep the full notes contract and MSW demo. State in the quick start and deployment guide that the linked backend is only partially compatible, and that a real deployment must provide an API implementing `openapi/openapi.json`.
- Add an explicit command for trying the production image with `APP_ENABLE_MOCKS=true`. Keep production mocks disabled by default and document the required `APP_API_BASE_URL` or upstream reverse-proxy configuration for a real API.
- Check that the image smoke test exercises the documented demo path and that real API requests cannot be mistaken for successful SPA fallback responses.

## P2: Verification and developer experience

### Test the delivered image

Playwright currently runs against `vite preview`; the image job checks only HTTP responses. Extend the image job to run the existing browser scenarios against the nginx image through `E2E_BASE_URL`, with mocks explicitly enabled. Check `/config.js`, the production CSP and cache headers, deep links, and the create/delete flow. Retain the preview suite for fast feedback.

### Show actionable mutation errors

`CreateNoteForm` displays a fixed save-error message although `getErrorMessage()` already provides safe, user-facing API and network messages. Use that helper in the form, and test network and API failures while confirming the entered text remains available for retry.

### Make template adoption and scaffolding reliable

The rename guide lists four files, but the template name and sample author also appear in route titles, tests, Compose files, CI image tags, and documentation. Expand the adoption checklist to cover those locations. Update `pnpm gen` so each layer receives an appropriate starting structure and meaningful public API, instead of the same placeholder component and trivial render test. Verify a generated example with formatting, types, lint, and architecture checks in a temporary project fixture.

### Make API drift checks read-only

`api:check` regenerates the committed SDK before comparing it, so a failed local check leaves tracked changes behind. Generate into a temporary directory, compare that output with `src/shared/api/generated/`, and keep `api:generate` as the explicit write command. Verify that a stale client makes the check fail without changing `git status`.

## Acceptance and baseline

Complete the work in the order above, one self-contained change at a time. Run `pnpm check` after code changes, `pnpm test:e2e` after route, page, build, or browser-delivery changes, and `pnpm docs:build` after documentation, configuration-schema, or exported-API changes. Run the image smoke test for runtime configuration and nginx changes. Preserve the existing coverage thresholds and architecture rules.

At review time, formatting, type checking, ESLint, Stylelint, and all 98 unit tests passed; aggregate coverage exceeded 90% for every metric. The full `pnpm check` stopped at Steiger with a local `EMFILE` file-watcher error. Playwright and `pnpm docs:build` could not start listeners in the restricted environment (`EPERM`). Recheck those commands in an unrestricted environment before treating either failure as a repository defect. `api:check` was not run during the review because its current implementation rewrites tracked generated files.
