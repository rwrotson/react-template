import { describe, expect, it } from 'vitest';

import { InvalidConfigError, readAppConfig } from './read-config';

describe('readAppConfig', () => {
  it('uses defaults for missing values', () => {
    expect(readAppConfig({})).toEqual({
      apiBaseUrl: '',
      logLevel: 'info',
      logFormat: 'console',
      enableMocks: false,
    });
  });

  it('treats a missing global as empty configuration', () => {
    expect(readAppConfig(undefined).logLevel).toBe('info');
  });

  it('reads the global written by config.js', () => {
    window.__APP_CONFIG__ = { LOG_LEVEL: 'debug' };
    try {
      expect(readAppConfig().logLevel).toBe('debug');
    } finally {
      delete window.__APP_CONFIG__;
    }
  });

  it('parses string values and trims trailing slashes from the API URL', () => {
    const config = readAppConfig({
      API_BASE_URL: 'https://api.example.com/',
      LOG_LEVEL: 'warn',
      LOG_FORMAT: 'json',
      ENABLE_MOCKS: 'true',
    });

    expect(config).toEqual({
      apiBaseUrl: 'https://api.example.com',
      logLevel: 'warn',
      logFormat: 'json',
      enableMocks: true,
    });
  });

  it('rejects invalid values with a readable message', () => {
    expect(() => readAppConfig({ LOG_LEVEL: 'verbose' })).toThrow(InvalidConfigError);
    expect(() => readAppConfig({ LOG_LEVEL: 'verbose' })).toThrow(/LOG_LEVEL/);
  });
});
