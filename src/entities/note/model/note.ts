/** Maximum note length accepted by the API. */
export const NOTE_MAX_LENGTH = 500;

/** A short text note. */
export interface Note {
  readonly id: string;
  readonly content: string;
}

/** Raised when a note does not exist. */
export class NoteNotFoundError extends Error {
  override readonly name = 'NoteNotFoundError';
  readonly noteId: string;

  constructor(noteId: string) {
    super(`Note ${noteId} not found`);
    this.noteId = noteId;
  }
}
