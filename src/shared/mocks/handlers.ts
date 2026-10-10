import { http, HttpResponse } from 'msw';

import { apiSchemas } from '@/shared/api';

import type { NotesDb } from './notes-db';

const PROBLEM = { 'Content-Type': 'application/problem+json' };

function problem(status: number, title: string, detail?: unknown): Response {
  return HttpResponse.json(
    { type: 'about:blank', title, status, detail },
    { status, headers: PROBLEM },
  );
}

/** Handlers implementing the notes contract from `openapi/openapi.json` on top of `db`. */
export function createHandlers(db: NotesDb, baseUrl = '') {
  const notes = `${baseUrl}/api/v1/notes`;
  return [
    http.get(notes, () => HttpResponse.json(db.list())),

    http.post(notes, async ({ request }) => {
      const body = apiSchemas.zCreateNote.safeParse(await request.json().catch(() => null));
      if (!body.success) {
        return problem(422, 'Unprocessable Content', 'Request validation failed');
      }
      return HttpResponse.json(db.insert(body.data.content), { status: 201 });
    }),

    http.get<{ id: string }>(`${notes}/:id`, ({ params }) => {
      const note = db.find(params.id);
      return note ? HttpResponse.json(note) : problem(404, 'Not Found', 'Note not found');
    }),

    http.delete<{ id: string }>(`${notes}/:id`, ({ params }) =>
      db.remove(params.id)
        ? new HttpResponse(null, { status: 204 })
        : problem(404, 'Not Found', 'Note not found'),
    ),
  ];
}
