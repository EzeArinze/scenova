import { and, asc, count, eq, gt, isNull, sql } from 'drizzle-orm'
import type db from '#/db'
import { project, scene, sceneRewrite } from '#/db/schema'
import { DraftError } from './error'
import { normalizeRewrite } from './rewrite-normalize'
import type { Rewrite } from './rewrite-normalize'
import type { RewriteScene } from './rewrite-prompt'
import type { DraftProvider } from './provider'

export const REWRITES_PER_DAY = 10

export type RewriteResult =
  | { status: 'applied'; scene: RewriteScene; omittedClaims: string[] }
  | { status: 'declined'; problem: string; omittedClaims: string[] }
  | { status: 'limit' | 'busy' | 'failed' | 'changed' }

type Deps = { db: typeof db; getProvider: () => DraftProvider }
type Args = { userId: string; sceneId: string; instruction: string }
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0]

const fields = (s: RewriteScene): RewriteScene => ({
  title: s.title,
  visual: s.visual,
  spokenLine: s.spokenLine,
  caption: s.caption,
  seconds: s.seconds,
})

/** Locks the scene's project and checks that this user may still edit it. */
async function lockScene(tx: Tx, sceneId: string, userId: string) {
  const [found] = await tx
    .select({ projectId: scene.projectId })
    .from(scene)
    .where(eq(scene.id, sceneId))
  if (!found) throw new Error('Scene not found')

  const [owner] = await tx
    .select()
    .from(project)
    .where(
      and(
        eq(project.id, found.projectId),
        eq(project.userId, userId),
        isNull(project.deletedAt),
      ),
    )
    .for('update')

  if (!owner) throw new Error('Scene not found')
  if (owner.status !== 'drafting' && owner.status !== 'ready') {
    throw new Error('This ad can no longer be edited')
  }

  // Read after the lock, so the order and text are current.
  const scenes = await tx
    .select()
    .from(scene)
    .where(eq(scene.projectId, owner.id))
    .orderBy(asc(scene.position))

  const index = scenes.findIndex((s) => s.id === sceneId)
  if (index < 0) throw new Error('Scene not found')

  return { owner, scenes, index }
}

export async function runRewrite(
  { db, getProvider }: Deps,
  { userId, sceneId, instruction }: Args,
): Promise<RewriteResult> {
  // 1. Check access and take one of today's rewrites.
  const claimed = await db.transaction(async (tx) => {
    // One at a time per user, so parallel requests cannot pass the limit.
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtext(${`rewrite:${userId}`}))`,
    )
    const context = await lockScene(tx, sceneId, userId)

    const since = new Date(Date.now() - 24 * 60 * 60 * 1000)
    const [{ used }] = await tx
      .select({ used: count() })
      .from(sceneRewrite)
      .where(
        and(eq(sceneRewrite.userId, userId), gt(sceneRewrite.createdAt, since)),
      )
    if (used >= REWRITES_PER_DAY) return null

    const [use] = await tx
      .insert(sceneRewrite)
      .values({ userId })
      .returning({ id: sceneRewrite.id })
    return { ...context, useId: use.id }
  })
  if (!claimed) return { status: 'limit' }

  const { owner, scenes, index, useId } = claimed
  const before = fields(scenes[index])

  // 2. Ask the model, outside any transaction.
  let rewrite: Rewrite
  try {
    const raw = await getProvider().rewriteScene({
      label: owner.analysis.label ?? 'a product',
      brief: owner.brief,
      mode: owner.mode,
      platform: owner.analysis.platform,
      tone: owner.analysis.tone,
      scene: before,
      previousLine: scenes[index - 1]?.spokenLine,
      nextLine: scenes[index + 1]?.spokenLine,
      request: instruction,
    })
    rewrite = normalizeRewrite(raw)
  } catch (e) {
    console.error('Scene rewrite failed', e)
    // A failure on our side does not use up a rewrite.
    await db.delete(sceneRewrite).where(eq(sceneRewrite.id, useId))
    const busy = e instanceof DraftError && e.code === 'busy'
    return { status: busy ? 'busy' : 'failed' }
  }

  // 3. Save, unless the scene was edited while the model was working.
  return db.transaction(async (tx): Promise<RewriteResult> => {
    const now = await lockScene(tx, sceneId, userId)
    const current = fields(now.scenes[now.index])
    if (JSON.stringify(current) !== JSON.stringify(before)) {
      return { status: 'changed' }
    }

    if (rewrite.applied) {
      await tx.update(scene).set(rewrite.scene).where(eq(scene.id, sceneId))
    }

    // Left-out claims join the ones from drafting, so the storyboard shows them.
    const omittedClaims = [
      ...new Set([
        ...(now.owner.analysis.omittedClaims ?? []),
        ...rewrite.omittedClaims,
      ]),
    ]
    if (rewrite.applied || rewrite.omittedClaims.length > 0) {
      await tx
        .update(project)
        .set({
          updatedAt: new Date(),
          analysis: { ...now.owner.analysis, omittedClaims },
        })
        .where(eq(project.id, now.owner.id))
    }

    return rewrite.applied
      ? {
          status: 'applied',
          scene: rewrite.scene,
          omittedClaims: rewrite.omittedClaims,
        }
      : {
          status: 'declined',
          problem: rewrite.problem,
          omittedClaims: rewrite.omittedClaims,
        }
  })
}
