export { createHttpNoteRepository } from './api/http-note-repository';
export { type Note, NOTE_MAX_LENGTH, NoteNotFoundError } from './model/note';
export { noteKeys, noteQueries } from './model/queries';
export type { NoteRepository } from './model/repository';
export { NoteRepositoryProvider, useNoteRepository } from './model/repository-context';
export { NoteCard, type NoteCardProps } from './ui/note-card';
