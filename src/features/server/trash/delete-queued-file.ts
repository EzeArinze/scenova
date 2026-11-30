import { remove } from '@tigrisdata/storage'
import { asc, eq, sql } from 'drizzle-orm'
import db from '#/db'
import { fileDeletion } from '#/db/schema'

export async function deleteQueuedFiles(limit = 200) {
  const files = await db
    .select()
    .from(fileDeletion)
    .orderBy(asc(fileDeletion.attempts), asc(fileDeletion.createdAt))
    .limit(limit)

  let failed = 0
  for (const { storageKey } of files) {
    const match = eq(fileDeletion.storageKey, storageKey)

    const result = await remove(storageKey).catch((error: unknown) => ({
      error,
    }))

    if (result.error) {
      failed++
      console.error('File delete failed', storageKey, result.error)
      await db
        .update(fileDeletion)
        .set({ attempts: sql`${fileDeletion.attempts} + 1` })
        .where(match)
    } else {
      await db.delete(fileDeletion).where(match)
    }
  }

  if (failed > 0) throw new Error(`${failed} file(s) were not deleted`)
  return files.length
}
