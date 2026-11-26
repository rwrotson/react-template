import { describe, expect, it } from 'vitest';

import { NoteNotFoundError } from './model/note';
import type { Note } from './model/note';
import type { NoteRepository } from './model/repository';

/** In-memory `NoteRepository` for tests; starts with `seed`. */
export function createFakeNoteRepository(seed: readonly Note[] = []): NoteRepository {
  let notes = [...seed];
  let nextId = 1;
  const find = (id: string): Note => {
    const note = notes.find((candidate) => candidate.id === id);
    if (note === undefined) {
      throw new NoteNotFoundError(id);
    }
    return note;
  };
  return {
    list: () => Promise.resolve([...notes]),
    get: (id) => Promise.resolve().then(() => find(id)),
    create: (content) => {
      const note = { id: `00000000-0000-4000-8000-${String(nextId++).padStart(12, '0')}`, content };
      notes = [note, ...notes];
      return Promise.resolve(note);
    },
    remove: (id) =>
      Promise.resolve().then(() => {
        find(id);
        notes = notes.filter((note) => note.id !== id);
      }),
  };
}

const MISSING_ID = 'ffffffff-ffff-4fff-8fff-ffffffffffff';

/** Behaviour every `NoteRepository` adapter must share; `create` returns an empty repository. */
export function describeNoteRepositoryContract(name: string, create: () => NoteRepository): void {
  describe(`${name} satisfies the NoteRepository contract`, () => {
    it('starts empty', async () => {
      await expect(create().list()).resolves.toEqual([]);
    });

    it('lists created notes, newest first', async () => {
      const repository = create();
      const first = await repository.create('first');
      const second = await repository.create('second');

      expect(first.content).toBe('first');
      await expect(repository.list()).resolves.toEqual([second, first]);
    });

    it('reads a note by ID', async () => {
      const repository = create();
      const note = await repository.create('read me');

      await expect(repository.get(note.id)).resolves.toEqual(note);
    });

    it('removes a note', async () => {
      const repository = create();
      const note = await repository.create('remove me');

      await repository.remove(note.id);

      await expect(repository.list()).resolves.toEqual([]);
    });

    it('throws NoteNotFoundError for a missing note', async () => {
      const repository = create();

      await expect(repository.get(MISSING_ID)).rejects.toThrow(NoteNotFoundError);
      await expect(repository.remove(MISSING_ID)).rejects.toThrow(NoteNotFoundError);
    });
  });
}
