import { describe, expect, it, vi } from 'vitest';

import { createApiClient, REQUEST_ID_HEADER } from './client';
import { ApiError, isApiError } from './errors';
import { listNotes, readNote } from './generated';

const NOTE_ID = '3f6c1f0e-7f0a-4f5e-9a51-2a3b4c5d6e7f';

function jsonResponse(body: unknown, status = 200, contentType = 'application/json'): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': contentType } });
}

describe('createApiClient', () => {
  it('sends requests to the base URL with a request ID', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse([]));
    const client = createApiClient({
      baseUrl: 'https://api.example.com',
      fetch: fetchMock,
      createRequestId: () => 'req-1',
    });

    const { data } = await listNotes({ client });

    expect(data).toEqual([]);
    const request = fetchMock.mock.calls[0]?.[0] as Request;
    expect(request.url).toBe('https://api.example.com/api/v1/notes');
    expect(request.headers.get(REQUEST_ID_HEADER)).toBe('req-1');
  });

  it('keeps a request ID set by the caller', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse([]));
    const client = createApiClient({ baseUrl: 'https://api.example.com', fetch: fetchMock });

    await listNotes({ client, headers: { [REQUEST_ID_HEADER]: 'given' } });

    const request = fetchMock.mock.calls[0]?.[0] as Request;
    expect(request.headers.get(REQUEST_ID_HEADER)).toBe('given');
  });

  it('throws problem details as ApiError', async () => {
    const problem = { type: 'about:blank', title: 'Not Found', status: 404 };
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse(problem, 404, 'application/problem+json'));
    const client = createApiClient({
      baseUrl: 'https://api.example.com',
      fetch: fetchMock,
      createRequestId: () => 'req-2',
    });

    const error: unknown = await readNote({ client, path: { note_id: NOTE_ID } }).catch(
      (caught: unknown) => caught,
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 404, problem, requestId: 'req-2', message: 'Not Found' });
    expect(isApiError(error, 404)).toBe(true);
    expect(isApiError(error, 500)).toBe(false);
  });

  it('throws ApiError without problem details for other error bodies', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response('upstream down', { status: 502 }));
    const client = createApiClient({ baseUrl: 'https://api.example.com', fetch: fetchMock });

    const error: unknown = await listNotes({ client }).catch((caught: unknown) => caught);

    expect(error).toMatchObject({
      status: 502,
      problem: undefined,
      message: 'Request failed with status 502',
    });
  });

  it('keeps response validation errors', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse([{ id: 'not-a-uuid' }]));
    const client = createApiClient({ baseUrl: 'https://api.example.com', fetch: fetchMock });

    const error: unknown = await listNotes({ client }).catch((caught: unknown) => caught);

    expect(error).not.toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ name: 'ZodError' });
  });

  it('keeps network errors', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockRejectedValue(new TypeError('Failed to fetch'));
    const client = createApiClient({ baseUrl: 'https://api.example.com', fetch: fetchMock });

    await expect(listNotes({ client })).rejects.toThrow('Failed to fetch');
  });
});

describe('isApiError', () => {
  it('rejects other errors', () => {
    expect(isApiError(new Error('x'))).toBe(false);
  });
});
