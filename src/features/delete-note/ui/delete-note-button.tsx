import type { ReactNode } from 'react';

import type { Note } from '@/entities/note';
import { ConfirmDialog } from '@/shared/ui';

import { useDeleteNote } from '../model/use-delete-note';

/** Button that deletes a note after confirmation. */
export function DeleteNoteButton({ note }: { readonly note: Note }): ReactNode {
  const deleteNote = useDeleteNote();
  return (
    <ConfirmDialog
      trigger="Delete"
      triggerLabel={`Delete note: ${note.content}`}
      title="Delete this note?"
      description={note.content}
      confirmLabel="Delete"
      onConfirm={() => deleteNote.mutateAsync(note.id).catch(() => undefined)}
    />
  );
}
