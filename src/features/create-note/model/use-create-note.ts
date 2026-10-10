import { useMutation, useQueryClient } from '@tanstack/react-query';

import { noteKeys, useNoteRepository } from '@/entities/note';

/** Creates a note and refreshes note queries. */
export function useCreateNote() {
  const repository = useNoteRepository();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (content: string) => repository.create(content),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: noteKeys.all }),
  });
}
