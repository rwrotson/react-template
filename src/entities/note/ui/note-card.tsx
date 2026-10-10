import type { ReactNode } from 'react';

import styles from './note-card.module.css';
import type { Note } from '../model/note';

export interface NoteCardProps {
  readonly note: Note;
  /** Controls rendered next to the note, such as feature buttons. */
  readonly actions?: ReactNode;
}

/** Displays a note with optional actions. */
export function NoteCard({ note, actions }: NoteCardProps): ReactNode {
  return (
    <article className={styles.card} aria-label={note.content}>
      <p className={styles.content}>{note.content}</p>
      {actions !== undefined && <div className={styles.actions}>{actions}</div>}
    </article>
  );
}
