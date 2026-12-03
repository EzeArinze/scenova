import { createServerFn } from '@tanstack/react-start'
import { tasks } from '@trigger.dev/sdk'
import { and, eq } from 'drizzle-orm'
import { z } from 'zod'
import db from '#/db'
import { fileDeletion, presenter, project } from '#/db/schema'
import { UnauthorizedMiddleware } from '#/middleware/middleware'
import type { deleteFilesTask } from '#/trigger/trash'

export const deletePresenter = createServerFn({ method: 'POST' })
  .middleware([UnauthorizedMiddleware])
  .validator(z.object({ id: z.uuid() }))
  .handler(async ({ data, context }) => {
    const { id } = context.user

    const result = await db.transaction(async (tx) => {
      const [row] = await tx
        .select({ storageKey: presenter.storageKey })
        .from(presenter)
        .where(and(eq(presenter.id, data.id), eq(presenter.userId, id)))
        .for('update')
      if (!row) return { error: 'Avatar not found.' }

      // A render in progress needs the face. Wait for it to finish.
      const [rendering] = await tx
        .select({ title: project.title })
        .from(project)
        .where(
          and(
            eq(project.presenterId, data.id),
            eq(project.status, 'generating'),
          ),
        )
        .limit(1)
      if (rendering) {
        return {
          error: `"${rendering.title || 'Untitled ad'}" is rendering with this avatar. Try again when it finishes.`,
        }
      }

      // Saved first, so a failed Tigris call never loses track of the file.
      await tx
        .insert(fileDeletion)
        .values({ storageKey: row.storageKey })
        .onConflictDoNothing()

      await tx.delete(presenter).where(eq(presenter.id, data.id))
      return { error: null }
    })

    if (result.error) throw new Error(result.error)

    // If this fails, the daily empty-trash task removes the file.
    try {
      await tasks.trigger<typeof deleteFilesTask>('delete-files', undefined)
    } catch (error) {
      console.error('Could not start delete-files', error)
    }
    return { id: data.id }
  })
