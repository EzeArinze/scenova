import { APIError } from 'better-auth/api'
import { and, eq } from 'drizzle-orm'
import db from '#/db'
import { accountCleanup, project } from '#/db/schema'

export async function assertCanDeleteAccount(userId: string) {
  const [rendering] = await db
    .select({ title: project.title })
    .from(project)
    .where(and(eq(project.userId, userId), eq(project.status, 'generating')))
    .limit(1)

  if (rendering.title) {
    throw new APIError('BAD_REQUEST', {
      message: `"${rendering.title || 'Untitled ad'}" is still rendering. Wait for it to finish, then try again.`,
    })
  }
}

export async function initializeAccountCleanUp({ userId }: { userId: string }) {
  await db.insert(accountCleanup).values({ userId }).onConflictDoNothing()
}
