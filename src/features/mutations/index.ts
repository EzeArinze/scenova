import type { ProjectData } from '#/helpers/catch-patches'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { projectKeys } from '../querries.ts/project-querries'
import { toast } from '#/components/ui/toast'

export function reportEditError(error: unknown) {
  console.error(error)
}

export function useEdit<V>(
  projectId: string,
  run: (vars: V) => Promise<unknown>,
  patch?: (data: ProjectData, vars: V) => ProjectData,
) {
  const qc = useQueryClient()
  const queryKey = projectKeys.detail(projectId)
  const mutationKey = ['project-edit', projectId]

  return useMutation<unknown, Error, V, { previous?: ProjectData }>({
    mutationKey,
    mutationFn: run,
    onMutate: async (vars) => {
      if (!patch) return {}
      // A poll that lands now would overwrite the optimistic change.
      await qc.cancelQueries({ queryKey })
      const previous = qc.getQueryData<ProjectData>(queryKey)
      if (previous) qc.setQueryData(queryKey, patch(previous, vars))
      return { previous }
    },
    onError: (error, _vars, context) => {
      if (context?.previous) qc.setQueryData(queryKey, context.previous)
      toast.add({ type: 'error', description: error.message })
      reportEditError(error)
    },
    onSettled: () => {
      if (qc.isMutating({ mutationKey }) === 1) {
        void qc.invalidateQueries({ queryKey })
      }
    },
  })
}
