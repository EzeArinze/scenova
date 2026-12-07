import { list, remove } from '@tigrisdata/storage'
import { asc, eq } from 'drizzle-orm'
import db from '#/db'
import { accountCleanup, user } from '#/db/schema'

const PAGE = 100
const PARALLEL = 20
const MAX_PAGES = 2000
const STALE_DAYS = 7

/**
 * Removes every file under `<userId>/` from Tigris, but only if the user no
 * longer exists. Safe to run again: it lists from the start each time.
 * Throws if any file could not be removed, so the caller retries.
 */
export async function sweepUserFiles(userId: string) {
  if (!userId) throw new Error('A user id is required.')

  const [stillThere] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.id, userId))
    .limit(1)

  if (stillThere.id) return { status: 'user_exists' as const, removed: 0 }

  // The trailing slash matters: "u1/" must never match "u10/".
  const prefix = `${userId}/`
  let removed = 0

  for (let pages = 0; pages < MAX_PAGES; pages++) {
    const { data, error } = await list({ prefix, limit: PAGE })

    if (error || !data) throw error ?? new Error('Could not list files.')

    const keys = data.items
      .map((item) => item.name)
      .filter((key) => key.startsWith(prefix))
    if (keys.length === 0) break

    let failed = 0
    for (let i = 0; i < keys.length; i += PARALLEL) {
      const results = await Promise.all(
        keys.slice(i, i + PARALLEL).map((key) =>
          remove(key).then(
            (result) => result.error,
            (thrown: unknown) => thrown,
          ),
        ),
      )
      failed += results.filter(Boolean).length
    }
    removed += keys.length - failed
    if (failed > 0) throw new Error(`${failed} file(s) were not removed.`)
  }

  await db.delete(accountCleanup).where(eq(accountCleanup.userId, userId))
  return { status: 'done' as const, removed }
}

/** Daily safety net: finishes cleanups that never ran, drops ones that never applied. */
export async function sweepPendingAccountCleanups() {
  const rows = await db
    .select()
    .from(accountCleanup)
    .orderBy(asc(accountCleanup.createdAt))
    .limit(50)

  const staleBefore = Date.now() - STALE_DAYS * 24 * 60 * 60 * 1000
  let failures = 0

  for (const row of rows) {
    try {
      const result = await sweepUserFiles(row.userId)
      // The account is still there a week later: the deletion never happened.
      if (
        result.status === 'user_exists' &&
        row.createdAt.getTime() < staleBefore
      ) {
        await db
          .delete(accountCleanup)
          .where(eq(accountCleanup.userId, row.userId))
      }
    } catch (error) {
      failures++
      console.error('Account cleanup failed', row.userId, error)
    }
  }

  if (failures > 0) throw new Error(`${failures} account cleanup(s) failed`)
  return rows.length
}
