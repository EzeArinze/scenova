import { createServerFn } from '@tanstack/react-start'
import { UnauthorizedMiddleware } from '#/middleware/middleware'
import { id } from './schema'
import { startDraft } from './save-draft'
import { claimRetry } from '#/features/ai/run-draft'

export const retryDrafting = createServerFn({ method: 'POST' })
  .middleware([UnauthorizedMiddleware])
  .validator(id)
  .handler(async ({ data, context }) => {
    const { attempt } = await claimRetry(context.user.id, data.id)
    await startDraft(data.id, attempt)
    return { ok: true as const }
  })
