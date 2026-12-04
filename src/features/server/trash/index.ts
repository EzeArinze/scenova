// db/project-trash.ts
import db from '#/db'
import { project } from '#/db/schemas/project.schema'
import { and, desc, eq, isNotNull } from 'drizzle-orm'
import { createServerFn } from '@tanstack/react-start'
import { tasks } from '@trigger.dev/sdk'
import { z } from 'zod'
import { UnauthorizedMiddleware } from '#/middleware/middleware'
import type { deleteFilesTask } from '../../../trigger/trash'
import { purgeOwnProject } from './purge-projects'

const params = z.object({ projectId: z.uuid() })

export const getTrash = createServerFn({ method: 'GET' })
  .middleware([UnauthorizedMiddleware])
  .handler(async ({ context }) => {
    const trash = db
      .select({
        id: project.id,
        title: project.title,
        mode: project.mode,
        deletedAt: project.deletedAt,
      })
      .from(project)
      .where(
        and(eq(project.userId, context.user.id), isNotNull(project.deletedAt)),
      )
      .orderBy(desc(project.deletedAt))
      .limit(50)

    return trash
  })

export const restoreProject = createServerFn({ method: 'POST' })
  .validator(params)
  .middleware([UnauthorizedMiddleware])
  .handler(async ({ context, data }) => {
    const [row] = await db
      .update(project)
      .set({ deletedAt: null })
      .where(
        and(
          eq(project.id, data.projectId),
          eq(project.userId, context.user.id),
          isNotNull(project.deletedAt),
        ),
      )
      .returning({ id: project.id })

    if (!row) throw new Error('This project is no longer in Trash.')
    return row
  })

export const purgeProject = createServerFn({ method: 'POST' })
  .validator(params)
  .middleware([UnauthorizedMiddleware])
  .handler(async ({ context, data }) => {
    const purged = await purgeOwnProject(data.projectId, context.user.id)
    if (!purged) throw new Error('This project is no longer in Trash.')

    // The project is already gone. If this fails, the daily task removes the files.
    try {
      await tasks.trigger<typeof deleteFilesTask>('delete-files', undefined)
    } catch (error) {
      console.error('Could not start delete-files', error)
    }
    return { id: data.projectId }
  })
