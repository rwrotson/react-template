# Getting Started

## Requirements

- [mise](https://mise.jdx.dev/) installs the pinned Node.js, pnpm, and hook tools from `mise.toml`.
- Docker is needed only for the container image.

```bash
mise install
pnpm install       # also installs the Git hooks (lefthook)
pnpm dev           # http://localhost:5173 with the API mocked by MSW
```

Activate mise in your shell (`eval "$(mise activate zsh)"` in `~/.zshrc`) so `pnpm` and `node` are on `PATH`. Git hooks don't need this: `scripts/hooks-env.sh` loads the mise tools for them.

To use a real backend, set `APP_ENABLE_MOCKS=false` in `.env`. The dev server proxies `/api` to `DEV_API_PROXY_TARGET`, which defaults to `http://localhost:8000`.

## Commands

| Command                                                             | Purpose                                                                                                |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `pnpm dev`                                                          | Dev server with HMR                                                                                    |
| `pnpm build`                                                        | Type check and production bundle in `dist/`                                                            |
| `pnpm preview`                                                      | Serve `dist/` locally                                                                                  |
| `pnpm check`                                                        | Format check, type check, ESLint, Stylelint, Steiger, knip, API client check, unit tests with coverage |
| `pnpm fmt` / `pnpm fmt:check`                                       | Prettier                                                                                               |
| `pnpm lint` / `pnpm lint:css` / `pnpm lint:arch` / `pnpm lint:dead` | ESLint / Stylelint / Steiger / knip                                                                    |
| `pnpm typecheck`                                                    | CSS module types and `tsc -b`                                                                          |
| `pnpm test` / `pnpm test:fast` / `pnpm test:watch`                  | Vitest with coverage / without coverage / watch                                                        |
| `pnpm test:e2e`                                                     | Playwright against the production build                                                                |
| `pnpm api:generate` / `pnpm api:check`                              | Regenerate the API client / fail when it is stale                                                      |
| `pnpm gen`                                                          | Scaffold a slice or a shared UI component                                                              |
| `pnpm docs` / `pnpm docs:build`                                     | Documentation site                                                                                     |
| `pnpm deps:audit`                                                   | Audit production dependencies                                                                          |
| `pnpm release`                                                      | Bump the version, update `CHANGELOG.md`, and tag                                                       |
| `pnpm template:check`                                               | List template names left in a new project                                                              |
| `pnpm agent:docs <path>`                                            | List the agent docs (`docs/agent/`) that apply to a path                                               |

## Commits and releases

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/), and the `commit-msg` hook checks them. `pnpm release` derives the next version from the commits, updates `CHANGELOG.md`, commits, and tags `vX.Y.Z`. Pushing the tag runs the release workflow.

## Starting a project from the template

1. Rename the project. `pnpm template:check` lists every remaining template name with its file and line:
   - Package and license: `name`, `description`, and `author` in `package.json`; `LICENSE`.
   - App name: `APP_NAME` in `src/shared/config/app-name.ts`. The document title, the home page heading, `index.html` (`%APP_NAME%`), and the tests use it; also update the `description` meta tag in `index.html`.
   - Image names: `compose.yml`, `compose.dev.yml` (including the backend image), the CI image tag in `.github/workflows/ci.yml`, the `LABEL` in `Dockerfile`, and the commands in `docs/deployment.md`.
   - Documentation: `README.md`, `docs/index.md`, `docs/.vitepress/config.ts`, and the backend links in `docs/architecture.md` and `docs/deployment.md`.
2. Replace `openapi/openapi.json` with your backend's schema and run `pnpm api:generate`.
3. Delete the notes example (`entities/note`, `features/create-note`, `features/delete-note`, `widgets/notes-list`, `pages/notes`, with their tests in `tests/unit` and `tests/support/note.ts`), or keep it as a reference until the first real slice exists. Replace the handlers and `notes-db.ts` in `shared/mocks` with ones for your API; the dev server, tests, and E2E use them.
4. Run `pnpm template:check` again. It exits with an error until no template names remain.
