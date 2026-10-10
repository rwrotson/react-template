import { useMutation, useQueryClient } from '@tanstack/react-query';

import { noteKeys, NoteNotFoundError, useNoteRepository } from '@/entities/note';

/** Deletes a note and refreshes note queries; a note that is already gone counts as deleted. */
export function useDeleteNote() {
  const repository = useNoteRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      try {
        await repository.remove(id);
      } catch (error) {
        if (!(error instanceof NoteNotFoundError)) {
          throw error;
        }
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: noteKeys.all }),
  });
}
