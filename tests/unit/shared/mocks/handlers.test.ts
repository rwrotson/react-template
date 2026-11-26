import { beforeEach, describe, expect, it } from 'vitest';

import { createHandlers } from '@/shared/mocks/handlers';
import { createNotesDb, seedNotes } from '@/shared/mocks/notes-db';
import { server } from '@tests/support';

const db = createNotesDb();

beforeEach(() => {
  db.reset();
  server.use(...createHandlers(db));
});

describe('mock note handlers', () => {
  it('serves the seed notes', async () => {
    const response = await fetch('/api/v1/notes');

    await expect(response.json()).resolves.toEqual(seedNotes);
  });

  it('rejects an invalid body with problem details', async () => {
    const response = await fetch('/api/v1/notes', { method: 'POST', body: 'not json' });

    expect(response.status).toBe(422);
    expect(response.headers.get('Content-Type')).toBe('application/problem+json');
    await expect(response.json()).resolves.toMatchObject({
      status: 422,
      title: 'Unprocessable Content',
    });
  });

  it('returns 404 problem details for a missing note', async () => {
    const response = await fetch('/api/v1/notes/missing');

    expect(response.status).toBe(404);
  });
});
