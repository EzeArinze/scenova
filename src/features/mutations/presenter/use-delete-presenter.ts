import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from '#/components/ui/toast'
import { projectKeys } from '#/features/querries.ts/project-querries'
import { deletePresenter } from '../../server/avatar/delete-presenter'

export function useDeletePresenter(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => deletePresenter({ data: { id } }),
    onError: (error) => {
      toast.add({
        type: 'error',
        description:
          error instanceof Error && error.message
            ? error.message
            : "Couldn't delete this avatar. Try again.",
      })
    },
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: projectKeys.presenters }),

        queryClient.invalidateQueries({ queryKey: projectKeys.all }),
      ]),
  })
}
