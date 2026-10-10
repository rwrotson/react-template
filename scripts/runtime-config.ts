import type { Plugin } from 'vite';
import { loadEnv } from 'vite';

export const ENV_PREFIX = 'APP_';

/** Builds the `config.js` body that exposes `APP_*` variables to the browser without the prefix. */
export function renderRuntimeConfig(env: Record<string, string | undefined>): string {
  const values: Record<string, string> = {};
  for (const key of Object.keys(env).sort()) {
    const value = env[key];
    if (key.startsWith(ENV_PREFIX) && value !== undefined) {
      values[key.slice(ENV_PREFIX.length)] = value;
    }
  }
  // Escape `<` so a value cannot close the surrounding script element.
  const json = JSON.stringify(values).replaceAll('<', '\\u003c');
  return `window.__APP_CONFIG__ = ${json};\n`;
}

/**
 * Serves `/config.js` from `APP_*` variables in `.env` files and the process environment for the
 * dev and preview servers. Mocks are enabled unless `APP_ENABLE_MOCKS` is set. The production image
 * writes the same file from the container environment at startup.
 */
export function runtimeConfigPlugin(): Plugin {
  let body = '';
  const serve = (
    _req: unknown,
    res: { setHeader: (name: string, value: string) => void; end: (chunk: string) => void },
  ): void => {
    res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(body);
  };
  return {
    name: 'app-runtime-config',
    configResolved(config) {
      const env = loadEnv(config.mode, config.envDir || process.cwd(), ENV_PREFIX);
      body = renderRuntimeConfig({ APP_ENABLE_MOCKS: 'true', ...env });
    },
    configureServer(server) {
      server.middlewares.use('/config.js', serve);
    },
    configurePreviewServer(server) {
      server.middlewares.use('/config.js', serve);
    },
  };
}
