import type { NoteResponse } from '@/shared/api';

/** In-memory note storage behind the mock handlers. */
export interface NotesDb {
  list(): NoteResponse[];
  find(id: string): NoteResponse | undefined;
  insert(content: string): NoteResponse;
  remove(id: string): boolean;
  reset(seed?: readonly NoteResponse[]): void;
}

export const seedNotes: readonly NoteResponse[] = [
  { id: '0d9f1d2c-4d1b-4c55-9a43-0a2a5b0c0001', content: 'Read the architecture guide' },
  { id: '0d9f1d2c-4d1b-4c55-9a43-0a2a5b0c0002', content: 'Add a feature with `pnpm gen slice`' },
];

/** Creates storage that starts with `seed` and assigns random IDs to new notes. */
export function createNotesDb(seed: readonly NoteResponse[] = seedNotes): NotesDb {
  let notes = [...seed];
  return {
    list: () => [...notes],
    find: (id) => notes.find((note) => note.id === id),
    insert: (content) => {
      const note = { id: crypto.randomUUID(), content };
      notes = [note, ...notes];
      return note;
    },
    remove: (id) => {
      const before = notes.length;
      notes = notes.filter((note) => note.id !== id);
      return notes.length < before;
    },
    reset: (next = seed) => {
      notes = [...next];
    },
  };
}
