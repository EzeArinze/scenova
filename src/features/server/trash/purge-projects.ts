import {
  and,
  asc,
  eq,
  inArray,
  isNotNull,
  lt,
  notExists,
  type SQL,
} from 'drizzle-orm'
import db from '#/db'
import { asset, fileDeletion, presenter, project } from '#/db/schema'

const BATCH = 20

async function purgeBatch(filter: SQL | undefined) {
  return db.transaction(async (tx) => {
    // The lock stops a restore from happening halfway through.
    const rows = await tx
      .select({ id: project.id })
      .from(project)
      .where(and(isNotNull(project.deletedAt), filter))
      .orderBy(asc(project.deletedAt))
      .limit(BATCH)
      .for('update')
    if (rows.length === 0) return 0
    const ids = rows.map((row) => row.id)

    // Save the keys first: deleting the project cascades to its assets.
    const files = await tx
      .select({ storageKey: asset.storageKey })
      .from(asset)
      .where(
        and(
          inArray(asset.projectId, ids),
          // Presenter images are never removed.
          notExists(
            tx
              .select({ id: presenter.id })
              .from(presenter)
              .where(eq(presenter.storageKey, asset.storageKey)),
          ),
        ),
      )
    if (files.length > 0) {
      await tx.insert(fileDeletion).values(files).onConflictDoNothing()
    }

    await tx.delete(project).where(inArray(project.id, ids))
    return ids.length
  })
}

/** "Delete forever": one trashed project, owner only. */
export async function purgeOwnProject(projectId: string, userId: string) {
  const count = await purgeBatch(
    and(eq(project.id, projectId), eq(project.userId, userId)),
  )
  return count === 1
}

/** Everything trashed more than `days` days ago. */
export async function purgeExpiredProjects(days: number) {
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
  let total = 0
  let count: number
  do {
    count = await purgeBatch(lt(project.deletedAt, cutoff))
    total += count
  } while (count === BATCH)
  return total
}
