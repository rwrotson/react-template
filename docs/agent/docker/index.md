# docker

nginx configuration and entrypoint scripts for the production image. Details: [docs/deployment.md](../../deployment.md).

- `entrypoint.d/16-runtime-config.envsh` builds `/config.js` at startup from the `APP_*` variables in the config schema. Keep its setting list in sync with the schema: see [src/shared/config](../src/shared/config/index.md).
- CI checks that an invalid `APP_API_BASE_URL` stops the container, and smoke-tests config, headers, and the `/api/` 404 with a read-only filesystem.
