import type db from '#/db'
import { project, scene } from '#/db/schema'
import {
  and,
  asc,
  eq,
  getTableColumns,
  isNotNull,
  isNull,
  sql,
} from 'drizzle-orm'

export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]

export const liveProjects = isNull(project.deletedAt)

export const trashedProjects = isNotNull(project.deletedAt)

export const userLiveProjects = (userId: string) =>
  and(eq(project.userId, userId), liveProjects)

export async function lockProject(tx: Tx, projectId: string, userId: string) {
  const [p] = await tx
    .select({ id: project.id })
    .from(project)
    .where(and(eq(project.id, projectId), userLiveProjects(userId)))
    .for('update')

  if (!p) throw new Error('Project not found')
  return p
}

export async function lockProjectByScene(
  tx: Tx,
  sceneId: string,
  userId: string,
) {
  const [p] = await tx
    .select({ id: project.id })
    .from(project)
    .where(
      and(
        eq(
          project.id,
          sql`(select ${scene.projectId} from ${scene} where ${scene.id} = ${sceneId})`,
        ),
        userLiveProjects(userId),
      ),
    )
    .for('update')

  if (!p) throw new Error('Scene not found')
  return p
}

export async function lockScene(tx: Tx, sceneId: string, userId: string) {
  const [found] = await tx
    .select({ owner: getTableColumns(project) })
    .from(scene)
    .innerJoin(project, eq(project.id, scene.projectId))
    .where(
      and(
        eq(scene.id, sceneId),
        eq(project.userId, userId),
        isNull(project.deletedAt),
      ),
    )
    .for('update', { of: project })

  if (!found) throw new Error('Scene not found')
  const { owner } = found
  if (owner.status !== 'drafting' && owner.status !== 'ready') {
    throw new Error('This ad can no longer be edited')
  }

  const scenes = await tx
    .select()
    .from(scene)
    .where(eq(scene.projectId, owner.id))
    .orderBy(asc(scene.position))

  const index = scenes.findIndex((s) => s.id === sceneId)
  if (index < 0) throw new Error('Scene not found')

  return { owner, scenes, index }
}
