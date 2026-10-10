import * as z from 'zod';

/**
 * Runtime configuration read from `window.__APP_CONFIG__`. Keys are `APP_*` environment variables
 * without the prefix; values arrive as strings.
 */
export const appConfigSchema = z.object({
  API_BASE_URL: z
    .string()
    .default('')
    .describe(
      'Origin of the backend API, for example `https://api.example.com`; empty uses the page origin',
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
