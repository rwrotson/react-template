# .github

CI/CD workflows, the setup composite action, and Dependabot.

`workflows/ci.yml` runs on pushes and pull requests to `main` and `dev`, and other workflows can call it (`workflow_call`). Permissions are `contents: read`, and actions are pinned to commit SHAs. `actions/setup` installs tools with mise, restores the pnpm store, and installs dependencies. The jobs run in parallel:

- **`quality`**: `fmt:check`, `typecheck`, `lint`, `lint:css`, `lint:arch`, `lint:dead`, `api:check`.
- **`test`**: `pnpm test` with 90% coverage; uploads the coverage report.
- **`e2e`**: Playwright in Chromium; uploads the report on failure.
- **`generators`**: runs every `pnpm gen` generator, then format, type, lint, architecture, and unit checks on the result.
- **`lowest`**: installs with `--resolution-mode=lowest-direct` and no lockfile, then runs `typecheck` and `test:fast`.
- **`build`**: `vite build` (`quality` already type-checks), `pnpm docs:build`, `pnpm deps:audit`, and a Trivy filesystem scan (CRITICAL/HIGH).
- **`image`**: builds the production image, checks that an invalid `APP_API_BASE_URL` stops it, smoke-tests it read-only (config, headers, `/api/` 404), runs the E2E suite against it with mocks enabled, and scans it with Trivy.

`workflows/release.yml` runs on `v*` tags and manual dispatch. It runs CI, scans the production image with Trivy, then pushes an amd64/arm64 image to GHCR and deploys the docs to GitHub Pages (`DOCS_BASE=/<repo>/`). Dependabot opens weekly grouped updates for npm, GitHub Actions (including the composite action), and Docker base images.

- Keep permissions minimal and pin new actions to a commit SHA.
