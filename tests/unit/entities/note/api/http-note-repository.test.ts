import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';

import { createHttpNoteRepository } from '@/entities/note/api/http-note-repository';
import { createApiClient } from '@/shared/api';
import { createHandlers, createNotesDb } from '@/shared/mocks';
import { server } from '@tests/support';
import { describeNoteRepositoryContract } from '@tests/support/note';

// Same origin as the test page; happy-dom enforces CORS on mocked cross-origin responses.
const BASE_URL = '';
const db = createNotesDb([]);

beforeEach(() => {
  db.reset([]);
  server.use(...createHandlers(db, BASE_URL));
});

const createRepository = () => createHttpNoteRepository(createApiClient({ baseUrl: BASE_URL }));

describeNoteRepositoryContract('HTTP repository with mock handlers', createRepository);

describe('createHttpNoteRepository', () => {
  it('passes through errors other than 404', async () => {
    server.use(
      http.get(`${BASE_URL}/api/v1/notes/:id`, () =>
        HttpResponse.json({ title: 'Service Unavailable', status: 503 }, { status: 503 }),
      ),
    );

    await expect(
      createRepository().get('00000000-0000-4000-8000-000000000001'),
    ).rejects.toMatchObject({
      name: 'ApiError',
      status: 503,
    });
  });
});
