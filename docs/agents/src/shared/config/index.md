# src/shared/config

The runtime config schema (`schema.ts`) and `readAppConfig()`, which validates `window.__APP_CONFIG__`. `/config.js` sets it from the `APP_*` variables named in the schema; other `APP_*` variables are not published. Details: [docs/configuration.md](../../../../configuration.md) (generated).

- The dev and preview servers build `/config.js` from `.env` (`scripts/runtime-config.ts`, mocks default to on). The container builds it at startup (`docker/entrypoint.d/16-runtime-config.envsh`).
- `readAppConfig()` runs once in `main.tsx`; components receive configuration through dependencies.
- When adding or changing a setting, update together: `schema.ts` (with `.describe()`), the setting list in `docker/entrypoint.d/16-runtime-config.envsh`, `.env.example`, and README. Tests check that `.env.example` and the entrypoint cover every setting.
- Every setting reaches the browser; never put secrets in them. Keep `.env` untracked.
- Run `pnpm docs:build` after changing the schema.
