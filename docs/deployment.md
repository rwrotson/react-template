# Deployment

## Container image

The `Dockerfile` has these stages:

- `deps`: installs packages with pnpm.
- `development`: runs the Vite dev server, for `compose.dev.yml`.
- `build`: bundles the app with `vite build`. Source maps are off; set `build.sourcemap: 'hidden'` in `vite.config.ts` when an error tracker uploads them in CI. The image build deletes any `.map` files.
- `production`: unprivileged nginx (UID 101, port 8080).

The production image:

- Serves the SPA with a fallback to `index.html` for client-side routes (a missing file with a static extension such as `.js`, `.css`, or `.png` is a `404`; other paths, including ones with dots, are routes), `/healthz` for health checks, and immutable caching for hashed `/assets/*`.
- Writes `/config.js` from the `APP_*` settings declared in the config schema at startup (`docker/entrypoint.d/16-runtime-config.envsh`). One image therefore works in every environment. See [Configuration](./configuration.md).
- Refuses to start when `APP_API_BASE_URL` is not empty or an `http(s)` origin with a port in 1–65535 and no path, query, or fragment. The browser applies the same rule and shows the error instead of starting.
- Sends a strict Content Security Policy and other security headers (`docker/nginx/templates/snippets/security-headers.conf.template`). `connect-src` includes `APP_API_BASE_URL` when it is set. HSTS belongs on the TLS-terminating proxy.
- Renders nginx templates into `/tmp`, so it runs with a read-only root filesystem, `cap_drop: ALL`, and `no-new-privileges`.

```bash
docker build -t react-app .
docker run --rm -p 8080:8080 -e APP_ENABLE_MOCKS=true react-app                      # demo with MSW
docker run --rm -p 8080:8080 -e APP_API_BASE_URL=https://api.example.com react-app   # real API
```

## API

The image serves no API, and mocks are disabled by default. A deployment needs a backend that implements `openapi/openapi.json`, reached in one of two ways:

- `APP_API_BASE_URL` set to the API origin. The backend must allow the page origin through CORS.
- `APP_API_BASE_URL` empty and a reverse proxy in front of nginx that routes `/api` to the backend.

Requests that reach nginx under `/api/` get a `404` problem response instead of the SPA fallback, so a missing route shows an error rather than an HTML page. [fastapi-template](https://github.com/rwrotson/fastapi-template) implements only part of the contract: creating and reading notes, without listing and deleting.

## Compose

`compose.yml` runs the image from `IMAGE_REF` on `127.0.0.1:${WEB_PORT:-8080}`, with a read-only filesystem and log rotation. Put a reverse proxy in front for TLS.

```bash
IMAGE_REF=ghcr.io/<owner>/<repo>:1.2.3 docker compose up -d
```

`compose.dev.yml` runs the dev server in a container with `src/` mounted. The `backend` profile starts [fastapi-template](https://github.com/rwrotson/fastapi-template) and proxies `/api` to it:

```bash
docker compose -f compose.yml -f compose.dev.yml up --build
APP_ENABLE_MOCKS=false docker compose -f compose.yml -f compose.dev.yml --profile backend up --build
```

## Releases

Pushing a `v*` tag runs `.github/workflows/release.yml`:

1. The full CI workflow.
2. A Trivy scan of the production image (CRITICAL/HIGH fail the release), then a multi-arch (amd64/arm64) image pushed to GHCR, tagged with the version, `major.minor`, and the commit SHA.
3. The documentation site deployed to GitHub Pages.

Pages must use **GitHub Actions** as its source, and the `github-pages` environment must allow `v*` tags. Updating the server is a manual step.
