import { http, HttpResponse } from 'msw';
import { describe, expect, it, vi } from 'vitest';

import { readAppConfig } from '@/shared/config';
import { createNoopLogger, type Logger } from '@/shared/lib/logger';
import { server } from '@/shared/testing';

import { createDependencies, createQueryClient } from './dependencies';

describe('createDependencies', () => {
  it('wires the HTTP note repository to the configured API', async () => {
    const note = { id: '3f6c1f0e-7f0a-4f5e-9a51-2a3b4c5d6e7f', content: 'From API' };
    server.use(http.get('/api/v1/notes', () => HttpResponse.json([note])));

    const dependencies = createDependencies(readAppConfig({}), createNoopLogger());

    await expect(dependencies.noteRepository.list()).resolves.toEqual([note]);
  });
});

describe('createQueryClient', () => {
  it('logs failed queries and mutations', async () => {
    const logger: Logger = { ...createNoopLogger(), error: vi.fn() };
    const client = createQueryClient(logger);
    const error = new Error('boom');

    await client
      .query({ queryKey: ['x'], queryFn: () => Promise.reject(error), retry: false })
      .catch(() => undefined);
    await client
      .getMutationCache()
      .build(client, { mutationKey: ['m'], mutationFn: () => Promise.reject(error) })
      .execute(undefined)
      .catch(() => undefined);

    expect(logger.error).toHaveBeenCalledWith('Query failed', { error, queryKey: ['x'] });
    expect(logger.error).toHaveBeenCalledWith('Mutation failed', { error, mutationKey: ['m'] });
  });
});
