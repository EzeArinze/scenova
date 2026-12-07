import {
  useMutation,
  useMutationState,
  useQueryClient,
} from '@tanstack/react-query'
import { projectKeys } from '../../querries.ts/project-querries'
import { rewriteScene } from '../../server/scene/rewrite-scene'
import { toast } from '#/components/ui/toast'
import { reportEditError } from '..'

const REWRITE_MESSAGES = {
  limit: 'You’ve used today’s rewrites. Try again tomorrow.',
  busy: 'The AI is busy right now. Try again in a few minutes.',
  failed: 'That rewrite didn’t work. Please try again.',
  changed: 'You edited this scene during the rewrite, so we kept your version.',
}

export function useRewrite(projectId: string) {
  const qc = useQueryClient()
  const queryKey = projectKeys.detail(projectId)
  const mutationKey = ['scene-rewrite', projectId]

  const mutation = useMutation({
    mutationKey,
    mutationFn: (v: { sceneId: string; instruction: string }) =>
      rewriteScene({
        data: { id: v.sceneId, instruction: v.instruction },
      }),
    onSuccess: (result) => {
      if (result.status === 'applied') return
      toast.add({
        type: 'error',
        description:
          result.status === 'declined'
            ? result.problem
            : REWRITE_MESSAGES[result.status],
      })
    },
    onError: (error) => {
      toast.add({ type: 'error', description: REWRITE_MESSAGES.failed })
      reportEditError(error)
    },
    // Returned, so the scene stays "updating" until the new text has arrived.
    onSettled: () => {
      // A pending quick edit will refresh the project when it finishes.
      if (qc.isMutating({ mutationKey: ['project-edit', projectId] }) === 0) {
        return qc.invalidateQueries({ queryKey })
      }
    },
  })

  const pendingIds = useMutationState({
    filters: { mutationKey, status: 'pending' },
    select: (m) => (m.state.variables as { sceneId: string }).sceneId,
  })

  return { mutate: mutation.mutate, pendingIds }
}
