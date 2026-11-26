import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { NoteRepositoryProvider } from '@/entities/note';
import type { NoteRepository } from '@/entities/note';
import { ToastProvider } from '@/shared/ui';
import { NotesList } from '@/widgets/notes-list/ui/notes-list';
import { createQueryWrapper } from '@tests/support';
import { createFakeNoteRepository } from '@tests/support/note';

function renderList(repository: NoteRepository): void {
  const QueryWrapper = createQueryWrapper();
  render(
    <QueryWrapper>
      <NoteRepositoryProvider value={repository}>
        <ToastProvider>
          <NotesList />
        </ToastProvider>
      </NoteRepositoryProvider>
    </QueryWrapper>,
  );
}

describe('NotesList', () => {
  it('shows a loading state, then the notes with delete actions', async () => {
    renderList(createFakeNoteRepository([{ id: '1', content: 'Buy milk' }]));

    expect(screen.getByRole('status')).toHaveTextContent('Loading notes');
    const list = await screen.findByRole('list', { name: 'Notes' });
    const item = within(list).getByRole('article', { name: 'Buy milk' });
    expect(within(item).getByRole('button', { name: 'Delete note' })).toBeInTheDocument();
  });

  it('removes a deleted note from the list', async () => {
    renderList(createFakeNoteRepository([{ id: '1', content: 'Buy milk' }]));

    await userEvent.click(await screen.findByRole('button', { name: 'Delete note' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Delete' }));

    expect(await screen.findByText(/No notes yet/)).toBeVisible();
  });

  it('shows an empty state', async () => {
    renderList(createFakeNoteRepository());

    expect(await screen.findByText(/No notes yet/)).toBeVisible();
  });

  it('shows an error and retries', async () => {
    const repository = createFakeNoteRepository([{ id: '1', content: 'Buy milk' }]);
    vi.spyOn(repository, 'list').mockRejectedValueOnce(new Error('offline'));
    renderList(repository);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not load notesSomething unexpected happened',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));

    await waitFor(() => {
      expect(screen.getByRole('list', { name: 'Notes' })).toBeInTheDocument();
    });
  });
});
