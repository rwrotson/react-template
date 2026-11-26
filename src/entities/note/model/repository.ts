import type { Note } from './note';

/**
 * Port for note storage. The HTTP adapter lives in the `api` segment; tests use the in-memory fake
 * from `@tests/support/note`. Implementations throw `NoteNotFoundError` for missing notes.
 */
export interface NoteRepository {
  list(): Promise<Note[]>;
  get(id: string): Promise<Note>;
  create(content: string): Promise<Note>;
  remove(id: string): Promise<void>;
}
