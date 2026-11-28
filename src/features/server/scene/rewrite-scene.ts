import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { UnauthorizedMiddleware } from '#/middleware/middleware'
import { runRewrite } from '#/features/ai/run-rewrite'
import { getProvider } from '#/features/ai/provider'

export const rewriteSceneSchema = z.object({
  id: z.string().uuid(),
  instruction: z.string().trim().min(1).max(300),
})

export const rewriteScene = createServerFn({ method: 'POST' })
  .middleware([UnauthorizedMiddleware])
  .validator(rewriteSceneSchema)
  .handler(async ({ data, context }) => {
    try {
      return await runRewrite(
        { getProvider },
        {
          userId: context.user.id,
          sceneId: data.id,
          instruction: data.instruction,
        },
      )
    } catch (e) {
      const err = e as { cause?: unknown; error?: unknown }
      const cause = (err.cause ?? err) as { error?: unknown; message?: string }
      console.error('rewriteScene failed:', e)
      console.error('cause:', cause.message, cause.error)
      // A plain error can always be sent to the browser.
      throw new Error('Rewrite failed')
    }
  })
