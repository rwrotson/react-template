import { queryOptions } from '@tanstack/react-query';

import type { NoteRepository } from './repository';

/** Query keys for note data; invalidate `noteKeys.all` after any change. */
export const noteKeys = {
  all: ['notes'] as const,
  list: () => [...noteKeys.all, 'list'] as const,
  detail: (id: string) => [...noteKeys.all, 'detail', id] as const,
};

/** Query options for note data read through `repository`. */
export const noteQueries = {
  list: (repository: NoteRepository) =>
    queryOptions({ queryKey: noteKeys.list(), queryFn: () => repository.list() }),
  detail: (repository: NoteRepository, id: string) =>
    queryOptions({ queryKey: noteKeys.detail(id), queryFn: () => repository.get(id) }),
};
