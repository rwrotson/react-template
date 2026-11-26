import { useQuery } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { noteKeys, noteQueries } from '@/entities/note/model/queries';
import {
  NoteRepositoryProvider,
  useNoteRepository,
} from '@/entities/note/model/repository-context';
import { createQueryWrapper } from '@tests/support';
import { createFakeNoteRepository } from '@tests/support/note';

const note = { id: '1', content: 'Buy milk' };

describe('noteQueries', () => {
  it('loads the list and a detail through the repository', async () => {
    const repository = createFakeNoteRepository([note]);
    const wrapper = createQueryWrapper();

    const { result: list } = renderHook(() => useQuery(noteQueries.list(repository)), { wrapper });
    const { result: detail } = renderHook(() => useQuery(noteQueries.detail(repository, '1')), {
      wrapper,
    });

    await waitFor(() => {
      expect(list.current.data).toEqual([note]);
    });
    await waitFor(() => {
      expect(detail.current.data).toEqual(note);
    });
  });

  it('nests every key under noteKeys.all', () => {
    expect(noteKeys.list().slice(0, 1)).toEqual(noteKeys.all);
    expect(noteKeys.detail('1').slice(0, 1)).toEqual(noteKeys.all);
  });
});

describe('useNoteRepository', () => {
  it('returns the provided repository', () => {
    const repository = createFakeNoteRepository();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <NoteRepositoryProvider value={repository}>{children}</NoteRepositoryProvider>
    );

    expect(renderHook(() => useNoteRepository(), { wrapper }).result.current).toBe(repository);
  });

  it('throws without a provider', () => {
    // React logs the render error before rethrowing it.
    vi.mocked(console.error).mockImplementation(() => undefined);

    expect(() => renderHook(() => useNoteRepository())).toThrow(/NoteRepositoryContext is missing/);
  });
});
