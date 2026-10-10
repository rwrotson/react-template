import * as z from 'zod';

import { NOTE_MAX_LENGTH } from '@/entities/note';

/** Validation of the create-note form. */
export const createNoteSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Write something first')
    .max(NOTE_MAX_LENGTH, `Keep it under ${String(NOTE_MAX_LENGTH)} characters`),
});
