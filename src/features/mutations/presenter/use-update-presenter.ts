import { useMutation, useQueryClient } from '@tanstack/react-query'
import { projectKeys } from '#/features/querries.ts/project-querries'
import { updatePresenter } from '../../server/avatar/update-presenter'

export function useUpdatePresenter(id: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      name,
      description,
    }: {
      name: string
      description: string
    }) =>
      updatePresenter({ data: { id, name, description: description || null } }),

    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: projectKeys.presenters }),
  })
}
