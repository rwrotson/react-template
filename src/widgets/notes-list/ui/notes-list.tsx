import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';

import { NoteCard, noteQueries, useNoteRepository } from '@/entities/note';
import { DeleteNoteButton } from '@/features/delete-note';
import { getErrorMessage } from '@/shared/api';
import { ErrorState, Spinner } from '@/shared/ui';

import styles from './notes-list.module.css';

/** List of notes with loading, error, and empty states. */
export function NotesList(): ReactNode {
  const repository = useNoteRepository();
  const notes = useQuery(noteQueries.list(repository));

  if (notes.isPending) {
    return <Spinner label="Loading notes" />;
  }
  if (notes.isError) {
    return (
      <ErrorState
        title="Could not load notes"
        message={getErrorMessage(notes.error)}
        onRetry={() => void notes.refetch()}
      />
    );
  }
  if (notes.data.length === 0) {
    return <p className={styles.empty}>No notes yet. Add the first one above.</p>;
  }
  return (
    <ul className={styles.list} aria-label="Notes">
      {notes.data.map((note) => (
        <li key={note.id}>
          <NoteCard note={note} actions={<DeleteNoteButton note={note} />} />
        </li>
      ))}
    </ul>
  );
}
