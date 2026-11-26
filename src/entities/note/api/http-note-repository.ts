import { createNote, deleteNote, isApiError, listNotes, readNote } from '@/shared/api';
import type { ApiClient } from '@/shared/api';

import { NoteNotFoundError } from '../model/note';
import type { Note } from '../model/note';
import type { NoteRepository } from '../model/repository';

async function mapNotFound<T>(id: string, request: Promise<T>): Promise<T> {
  try {
    return await request;
  } catch (error) {
    throw isApiError(error, 404) ? new NoteNotFoundError(id) : error;
  }
}

/** Note repository backed by the `/api/v1/notes` endpoints. */
export function createHttpNoteRepository(client: ApiClient): NoteRepository {
  return {
    list: async () => {
      const { data } = await listNotes({ client, throwOnError: true });
      return data.map((note): Note => ({ id: note.id, content: note.content }));
    },
    get: async (id) => {
      const { data } = await mapNotFound(
        id,
        readNote({ client, path: { note_id: id }, throwOnError: true }),
      );
      return { id: data.id, content: data.content };
    },
    create: async (content) => {
      const { data } = await createNote({ client, body: { content }, throwOnError: true });
      return { id: data.id, content: data.content };
    },
    remove: async (id) => {
      await mapNotFound(id, deleteNote({ client, path: { note_id: id }, throwOnError: true }));
    },
  };
}
