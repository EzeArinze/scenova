import { useMutation, useQueryClient } from '@tanstack/react-query'
import { projectKeys } from '#/features/querries.ts/project-querries'
import { retryDrafting } from '../../server/projects/retry-drafting'

export function useRetryDrafting(projectId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationKey: ['retry-drafting', projectId],
    mutationFn: () => retryDrafting({ data: { id: projectId } }),
    onSettled: () =>
      qc.invalidateQueries({ queryKey: projectKeys.detail(projectId) }),
  })
}
