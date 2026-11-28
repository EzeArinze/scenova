import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from '#/components/ui/toast'
import { deleteProject } from '#/features/server/projects/delete-project'
import {
  projectsListKey,
  projectsListQuery,
} from '../querries.ts/get-projects-query'

export function useTrashProject() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (projectId: string) => deleteProject({ data: { projectId } }),
    onSuccess: async (_result, projectId) => {
      // Stop an older fetch from putting the card back.
      await queryClient.cancelQueries({ queryKey: projectsListKey })
      queryClient.setQueryData(
        projectsListQuery.queryKey,
        (current) =>
          current && {
            ...current,
            pages: current.pages.map((page) => ({
              ...page,
              items: page.items.filter((item) => item.id !== projectId),
            })),
          },
      )
    },
    onError: () => {
      toast.add({
        type: 'error',
        description: "Couldn't move this project to Trash. Try again.",
      })
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: projectsListKey }),
  })
}

// export function useTrashProject() {
//   const queryClient = useQueryClient()

//   return useMutation({
//     mutationFn: (projectId: string) => deleteProject({ data: { projectId } }),
//     // Stop an older fetch from putting the card back.
//     onSuccess: () => queryClient.cancelQueries({ queryKey: projectsListKey }),
//     onError: () => {
//       toast.add({
//         type: 'error',
//         description: "Couldn't move this project to Trash. Try again.",
//       })
//     },
//     // Refetches every cached page, since removing one shifts the others.
//     onSettled: () =>
//       queryClient.invalidateQueries({ queryKey: projectsListKey }),
//   })
// }
