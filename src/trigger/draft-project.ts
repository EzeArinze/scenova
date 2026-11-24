import { DraftError } from '#/features/ai/error'
import { loadPhotos } from '#/features/ai/load-images'
import { getProvider } from '#/features/ai/provider'
import { markFailed, reasonFor, runDraft } from '#/features/ai/run-draft'
import { AbortTaskRunError, logger, task } from '@trigger.dev/sdk'

export type DraftProjectPayload = { projectId: string }

export const draftProject = task({
  id: 'draft-project',
  maxDuration: 120,
  retry: {
    maxAttempts: 3,
    minTimeoutInMs: 5_000,
    maxTimeoutInMs: 60_000,
    factor: 2,
  },
  run: async (payload: DraftProjectPayload) => {
    try {
      const outcome = await runDraft(payload.projectId, {
        provider: getProvider(),
        loadPhotos: loadPhotos,
      })
      logger.info('draft finished', { projectId: payload.projectId, outcome })
      return { outcome }
    } catch (error) {
      // Retrying cannot fix a missing key or a project with no photo.
      if (error instanceof DraftError && !error.retryable) {
        throw new AbortTaskRunError(error.message)
      }
      throw error
    }
  },
  // After the last attempt has failed: show the user a failed project with a
  // Retry button instead of leaving it on "Drafting…" forever.
  onFailure: async ({ payload, error }) => {
    await markFailed(payload.projectId, reasonFor(error))
  },
})
