import { createServerFn } from '@tanstack/react-start'
import { and, eq, isNull, ne } from 'drizzle-orm'
import { z } from 'zod'
import db from '#/db'
import { project } from '#/db/schema'
import { UnauthorizedMiddleware } from '#/middleware/middleware'

export const deleteProject = createServerFn({ method: 'POST' })
  .middleware([UnauthorizedMiddleware])
  .validator(z.object({ projectId: z.string().min(1) }))
  .handler(async ({ data, context }) => {
    const userId = context.user.id

    // One statement, so the ownership and status checks cannot go stale.
    const [row] = await db
      .update(project)
      .set({ deletedAt: new Date() })
      .where(
        and(
          eq(project.id, data.projectId),
          eq(project.userId, userId),
          isNull(project.deletedAt),
          ne(project.status, 'generating'),
        ),
      )
      .returning({ id: project.id })

    if (!row) throw new Error('This project cannot be moved to Trash.')
    return { id: row.id }
  })
