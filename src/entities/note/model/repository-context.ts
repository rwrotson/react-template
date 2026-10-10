import { createRequiredContext } from '@/shared/lib/react';

import type { NoteRepository } from './repository';

const { Provider, useValue } = createRequiredContext<NoteRepository>('NoteRepositoryContext');

/** Provides the note repository; the application wires the HTTP adapter here. */
export const NoteRepositoryProvider = Provider;

/** Returns the note repository from the nearest provider. */
export const useNoteRepository = useValue;
