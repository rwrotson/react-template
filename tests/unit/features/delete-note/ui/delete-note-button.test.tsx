import type { QueryClient } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { noteKeys, NoteNotFoundError, NoteRepositoryProvider } from '@/entities/note';
import type { NoteRepository } from '@/entities/note';
import { DeleteNoteButton } from '@/features/delete-note/ui/delete-note-button';
import { ToastProvider } from '@/shared/ui';
import { createQueryWrapper, createTestQueryClient } from '@tests/support';
import { createFakeNoteRepository } from '@tests/support/note';

const note = { id: '1', content: 'Buy milk' };

function renderButton(
  repository: NoteRepository,
  queryClient: QueryClient = createTestQueryClient(),
): void {
  const QueryWrapper = createQueryWrapper(queryClient);
  render(
    <QueryWrapper>
      <NoteRepositoryProvider value={repository}>
        <ToastProvider>
          <DeleteNoteButton note={note} />
        </ToastProvider>
      </NoteRepositoryProvider>
    </QueryWrapper>,
  );
}

async function confirmDelete(): Promise<void> {
  await userEvent.click(screen.getByRole('button', { name: 'Delete note' }));
  await userEvent.click(await screen.findByRole('button', { name: 'Delete' }));
}

describe('DeleteNoteButton', () => {
  it('describes the trigger with the note content', () => {
    renderButton(createFakeNoteRepository([note]));

    expect(screen.getByRole('button', { name: 'Delete note' })).toHaveAccessibleDescription(
      'Buy milk',
    );
  });

  it('deletes the note after confirmation and refreshes note queries', async () => {
    const repository = createFakeNoteRepository([note]);
    const queryClient = createTestQueryClient();
    const invalidate = vi.spyOn(queryClient, 'invalidateQueries');
    renderButton(repository, queryClient);

    await confirmDelete();

    await waitFor(async () => {
      expect(await repository.list()).toEqual([]);
    });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: noteKeys.all });
  });

  it('treats a note that is already gone as deleted', async () => {
    const repository = createFakeNoteRepository();
    const remove = vi.spyOn(repository, 'remove');
    renderButton(repository);

    await confirmDelete();

    await waitFor(() => {
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });
    await expect(remove.mock.results[0]?.value).rejects.toThrow(NoteNotFoundError);
  });

  it('closes the dialog and reports a failed deletion', async () => {
    const repository = createFakeNoteRepository([note]);
    vi.spyOn(repository, 'remove').mockRejectedValue(new Error('offline'));
    renderButton(repository);

    await confirmDelete();

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not delete the note');
    expect(
      screen.queryByRole('alertdialog', { name: 'Delete this note?' }),
    ).not.toBeInTheDocument();
    await expect(repository.list()).resolves.toEqual([note]);
  });
});
