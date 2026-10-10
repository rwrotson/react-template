import type { ReactNode } from 'react';

import type { Note } from '@/entities/note';
import { getErrorMessage } from '@/shared/api';
import { ConfirmDialog, useToast } from '@/shared/ui';

import { useDeleteNote } from '../model/use-delete-note';

/** Button that deletes a note after confirmation. */
export function DeleteNoteButton({ note }: { readonly note: Note }): ReactNode {
  const deleteNote = useDeleteNote();
  const toast = useToast();
  return (
    <ConfirmDialog
      trigger="Delete"
      triggerLabel="Delete note"
      triggerDescription={note.content}
      title="Delete this note?"
      description={note.content}
      confirmLabel="Delete"
      onConfirm={() =>
        deleteNote.mutateAsync(note.id).catch((error: unknown) => {
          toast.show({
            title: 'Could not delete the note',
            description: getErrorMessage(error),
            type: 'error',
          });
        })
      }
    />
  );
}
