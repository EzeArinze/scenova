import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from '#/components/ui/toast'
import { trashQuery } from '../querries.ts/trash-queries'
import { purgeProject, restoreProject } from '../server/trash'

export function useTrashActions(projectId: string) {
  const queryClient = useQueryClient()

  // Waits for the refetch, so the row stays busy until it leaves the list.
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: trashQuery.queryKey }),
      // CHECK: must match the key in get-projects-query.ts.
      queryClient.invalidateQueries({ queryKey: ['project-list'] }),
    ])

  const showError = (description: string) => () => {
    toast.add({ type: 'error', description })
  }

  const restore = useMutation({
    mutationFn: () => restoreProject({ data: { projectId } }),
    onError: showError("Couldn't restore this project. Try again."),
    onSettled: refresh,
  })

  const purge = useMutation({
    mutationFn: () => purgeProject({ data: { projectId } }),
    onError: showError("Couldn't delete this project. Try again."),
    onSettled: refresh,
  })

  return { restore, purge }
}
