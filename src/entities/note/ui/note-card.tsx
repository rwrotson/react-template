import { useId } from 'react';
import type { ReactNode } from 'react';

import type { Note } from '../model/note';

import styles from './note-card.module.css';

export interface NoteCardProps {
  readonly note: Note;
  /** Controls rendered next to the note, such as feature buttons. */
  readonly actions?: ReactNode;
}

/** Displays a note with optional actions. */
export function NoteCard({ note, actions }: NoteCardProps): ReactNode {
  const contentId = useId();
  return (
    <article className={styles.card} aria-labelledby={contentId}>
      <p id={contentId} className={styles.content}>
        {note.content}
      </p>
      {actions !== undefined && <div className={styles.actions}>{actions}</div>}
    </article>
  );
}
