import { useForm } from '@tanstack/react-form';
import type { ReactNode } from 'react';

import { NOTE_MAX_LENGTH } from '@/entities/note';
import { getErrorMessage } from '@/shared/api';
import { Button, TextAreaField } from '@/shared/ui';

import { createNoteSchema } from '../model/schema';
import { useCreateNote } from '../model/use-create-note';

import styles from './create-note-form.module.css';

/** Form that validates and creates a note. */
export function CreateNoteForm(): ReactNode {
  const createNote = useCreateNote();
  const form = useForm({
    defaultValues: { content: '' },
    validators: { onSubmit: createNoteSchema },
    onSubmit: async ({ value, formApi }) => {
      await createNote.mutateAsync(value.content.trim());
      formApi.reset();
    },
  });

  return (
    <form
      className={styles.form}
      aria-label="New note"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit().catch(() => undefined);
      }}
    >
      <form.Field name="content">
        {(field) => (
          <TextAreaField
            label="New note"
            name={field.name}
            value={field.state.value}
            onChange={field.handleChange}
            onBlur={field.handleBlur}
            error={field.state.meta.errors[0]?.message}
            description={`Up to ${String(NOTE_MAX_LENGTH)} characters`}
            placeholder="What's on your mind?"
          />
        )}
      </form.Field>
      {createNote.isError && (
        <p role="alert" className={styles.error}>
          {getErrorMessage(createNote.error)}
        </p>
      )}
      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(isSubmitting) => (
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : 'Add note'}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
