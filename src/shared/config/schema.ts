import * as z from 'zod';

// Empty or an origin, as in docker/entrypoint.d/16-runtime-config.envsh: the value goes into the CSP.
const API_ORIGIN = /^(https?:\/\/([A-Za-z0-9.-]+|\[[0-9A-Fa-f:.]+\])(:[0-9]+)?\/?)?$/;

/**
 * Runtime configuration read from `window.__APP_CONFIG__`. Keys are `APP_*` environment variables
 * without the prefix; values arrive as strings.
 */
export const appConfigSchema = z.object({
  API_BASE_URL: z
    .string()
    .regex(API_ORIGIN, 'Expected an http(s) origin without a path, query, or fragment')
    .default('')
    .describe(
      'Origin of the backend API without a path, for example `https://api.example.com`; empty uses the page origin',
    ),
  LOG_LEVEL: z
    .enum(['debug', 'info', 'warn', 'error', 'silent'])
    .default('info')
    .describe('Minimum level written by the browser logger'),
  LOG_FORMAT: z
    .enum(['console', 'json'])
    .default('console')
    .describe('Readable console output or one JSON object per entry'),
  ENABLE_MOCKS: z
    .stringbool()
    .default(false)
    .describe(
      'Serve the API from MSW mocks in the browser; the dev and preview servers default to `true`',
    ),
});

/** Validated runtime configuration. */
export interface AppConfig {
  readonly apiBaseUrl: string;
  readonly logLevel: z.infer<typeof appConfigSchema>['LOG_LEVEL'];
  readonly logFormat: z.infer<typeof appConfigSchema>['LOG_FORMAT'];
  readonly enableMocks: boolean;
}
