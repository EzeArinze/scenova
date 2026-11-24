import { tasks } from '@trigger.dev/sdk'
import type { draftProject } from '#/trigger/draft-project'
import { markFailed } from '#/features/ai/run-draft'

export async function startDraft(projectId: string, attempt: number) {
  try {
    await tasks.trigger<typeof draftProject>(
      'draft-project',
      { projectId },
      { idempotencyKey: `draft-${projectId}-${attempt}` },
    )
    return true
  } catch (error) {
    console.error('could not start draft', projectId, error)
    await markFailed(projectId, 'error')
    return false
  }
}
