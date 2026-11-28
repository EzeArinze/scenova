import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import db from '#/db'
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
  .handler(({ data, context }) =>
    runRewrite(
      { db, getProvider },
      {
        userId: context.user.id,
        sceneId: data.id,
        instruction: data.instruction,
      },
    ),
  )
