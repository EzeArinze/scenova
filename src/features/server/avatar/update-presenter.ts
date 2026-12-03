import { createServerFn } from '@tanstack/react-start'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import db from '#/db'
import { presenter } from '#/db/schema'
import { DESCRIPTION_MAX, NAME_MAX } from './index'
import { UnauthorizedMiddleware } from '#/middleware/middleware'

const input = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1).max(NAME_MAX),
  description: z.string().trim().max(DESCRIPTION_MAX).nullable(),
})

export const updatePresenter = createServerFn({ method: 'POST' })
  .middleware([UnauthorizedMiddleware])
  .validator(input)
  .handler(async ({ data, context }) => {

     const { id } = context.user

    const [row] = await db
      .update(presenter)
      .set({ name: data.name, description: data.description || null })
      .where(
        and(eq(presenter.id, data.id), eq(presenter.userId, id)),
      )
      .returning({ id: presenter.id })

    if (!row) throw new Error('Avatar not found.')
    return row
  })
