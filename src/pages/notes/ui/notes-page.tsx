import type { ReactNode } from 'react';

import { CreateNoteForm } from '@/features/create-note';
import { NotesList } from '@/widgets/notes-list';

import styles from './notes-page.module.css';

/** Notes page: create form and the list of notes. */
export function NotesPage(): ReactNode {
  return (
    <section className={styles.page}>
      <h1 className={styles.title}>Notes</h1>
      <CreateNoteForm />
      <NotesList />
    </section>
  );
}
