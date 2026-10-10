import * as z from 'zod';

import { type AppConfig, appConfigSchema } from './schema';

/** Raised when the runtime configuration does not match the schema. */
export class InvalidConfigError extends Error {
  override readonly name = 'InvalidConfigError';
}

/** Validates raw runtime configuration, by default the one written by `/config.js`. */
export function readAppConfig(raw: unknown = window.__APP_CONFIG__): AppConfig {
  if (raw === undefined) {
    throw new InvalidConfigError('Runtime configuration is missing: /config.js did not load');
  }
  const result = appConfigSchema.safeParse(raw);
  if (!result.success) {
    throw new InvalidConfigError(
      `Invalid runtime configuration:\n${z.prettifyError(result.error)}`,
    );
  }
  const values = result.data;
  return {
    apiBaseUrl: values.API_BASE_URL.replace(/\/+$/, ''),
    logLevel: values.LOG_LEVEL,
    logFormat: values.LOG_FORMAT,
    enableMocks: values.ENABLE_MOCKS,
  };
}
