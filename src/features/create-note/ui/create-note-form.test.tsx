import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { NOTE_MAX_LENGTH, type NoteRepository, NoteRepositoryProvider } from '@/entities/note';
import { createFakeNoteRepository } from '@/entities/note/testing';
import { createQueryWrapper } from '@/shared/testing';

import { CreateNoteForm } from './create-note-form';

function renderForm(repository: NoteRepository = createFakeNoteRepository()): {
  repository: NoteRepository;
} {
  const QueryWrapper = createQueryWrapper();
  render(
    <QueryWrapper>
      <NoteRepositoryProvider value={repository}>
        <CreateNoteForm />
      </NoteRepositoryProvider>
    </QueryWrapper>,
  );
  return { repository };
}

const textbox = () => screen.getByRole('textbox', { name: 'New note' });
const submit = () => userEvent.click(screen.getByRole('button', { name: 'Add note' }));

describe('CreateNoteForm', () => {
  it('creates a trimmed note and clears the field', async () => {
    const { repository } = renderForm();

    await userEvent.type(textbox(), '  Buy milk  ');
    await submit();

    await waitFor(async () => {
      expect(await repository.list()).toMatchObject([{ content: 'Buy milk' }]);
    });
    await waitFor(() => {
      expect(textbox()).toHaveValue('');
    });
  });

  it('rejects an empty note', async () => {
    const { repository } = renderForm();

    await userEvent.type(textbox(), '   ');
    await submit();

    expect(await screen.findByText('Write something first')).toBeVisible();
    expect(textbox()).toHaveAttribute('aria-invalid', 'true');
    await expect(repository.list()).resolves.toEqual([]);
  });

  it('rejects a note that is too long', async () => {
    renderForm();

    await userEvent.click(textbox());
    await userEvent.paste('x'.repeat(NOTE_MAX_LENGTH + 1));
    await submit();

    expect(await screen.findByText(/Keep it under/)).toBeVisible();
  });

  it('reports a failed save and keeps the input', async () => {
    const repository = createFakeNoteRepository();
    vi.spyOn(repository, 'create').mockRejectedValue(new Error('offline'));
    renderForm(repository);

    await userEvent.type(textbox(), 'Buy milk');
    await submit();

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not save the note');
    expect(textbox()).toHaveValue('Buy milk');
  });
});
