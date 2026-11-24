// The database side of drafting: who may start a draft, saving the result,
// and recording a failure. No network calls live here, so it is fully testable.

import { and, eq, gt, isNull, ne, sql } from 'drizzle-orm'
import db from '#/db'
import { project, scene } from '#/db/schema'
import { DraftError, normalizeDraft } from './normalize'
import type { DraftImage } from './prompt'
import type { DraftProvider } from './provider'

/**
 * Drafts one user may start per rolling 24 hours. The free model quota is
 * shared by every user, so this keeps one person from using it all up.
 */
export const DRAFTS_PER_DAY = 5
/** Starts (the first one plus retries) allowed for one project. */
export const MAX_DRAFT_ATTEMPTS = 3

export type FailureReason = 'unusable_photo' | 'busy' | 'error'

export class DraftLimitError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DraftLimitError'
  }
}

const DAY_MS = 24 * 60 * 60 * 1000

// Either the shared db or a transaction. Inside a transaction always pass the
// transaction: using db there needs a second connection and can deadlock.
type Executor = Pick<typeof db, '$count'>

/** Projects of this user whose draft started in the last 24 hours. */
async function draftsToday(
  ex: Executor,
  userId: string,
  exceptProjectId?: string,
) {
  const since = new Date(Date.now() - DAY_MS)
  return ex.$count(
    project,
    and(
      eq(project.userId, userId),
      gt(project.lastDraftAt, since),
      exceptProjectId ? ne(project.id, exceptProjectId) : undefined,
    ),
  )
}

/** Throws when the user is out of drafts for today. Call before creating. */
export async function assertCanStartDraft(userId: string) {
  if ((await draftsToday(db, userId)) >= DRAFTS_PER_DAY) {
    throw new DraftLimitError(
      "You've reached today's limit for new ads. Come back tomorrow.",
    )
  }
}

/**
 * Puts a failed project back to drafting for another try. Only the owner's
 * failed project qualifies, never one whose photo was refused, and only a few
 * times. The row is locked so a double click starts one run, not two.
 * Returns the attempt number, which the caller uses as the run's idempotency key.
 */
export async function claimRetry(userId: string, projectId: string) {
  return db.transaction(async (tx) => {
    const [row] = await tx
      .select({
        status: project.status,
        reason: project.failureReason,
        attempts: project.draftAttempts,
      })
      .from(project)
      .where(
        and(
          eq(project.id, projectId),
          eq(project.userId, userId),
          isNull(project.deletedAt),
        ),
      )
      .for('update')

    if (!row) throw new Error('Project not found')
    if (row.status !== 'failed' || row.reason === 'unusable_photo') {
      throw new Error('This ad cannot be retried')
    }
    if (row.attempts >= MAX_DRAFT_ATTEMPTS) {
      throw new DraftLimitError(
        'Drafting keeps failing for this ad. Try starting a new one.',
      )
    }
    if ((await draftsToday(tx, userId, projectId)) >= DRAFTS_PER_DAY) {
      throw new DraftLimitError(
        "You've reached today's limit for new ads. Come back tomorrow.",
      )
    }

    const attempt = row.attempts + 1
    await tx
      .update(project)
      .set({
        status: 'drafting',
        failureReason: null,
        draftAttempts: attempt,
        lastDraftAt: new Date(),
      })
      .where(eq(project.id, projectId))
    return { attempt }
  })
}

/** Moves a drafting project to failed. Never touches one that already finished. */
export async function markFailed(projectId: string, reason: FailureReason) {
  await db
    .update(project)
    .set({ status: 'failed', failureReason: reason })
    .where(and(eq(project.id, projectId), eq(project.status, 'drafting')))
}

export function reasonFor(error: unknown): FailureReason {
  return error instanceof DraftError && error.code === 'busy' ? 'busy' : 'error'
}

/** "a vitamin C serum bottle" -> "Vitamin C serum bottle". */
function titleFromLabel(label: string) {
  const bare = label.replace(/^(a|an|the)\s+/i, '').trim() || label
  return bare.charAt(0).toUpperCase() + bare.slice(1)
}

export type DraftOutcome = 'saved' | 'skipped' | 'unusable'

export type DraftDeps = {
  provider: DraftProvider
  /** Reads the project's source photos from storage. */
  loadPhotos: (projectId: string) => Promise<DraftImage[]>
}

/**
 * Drafts one project. Safe to run twice: a project that is no longer drafting,
 * or already has scenes, is left alone. Throws a DraftError when trying again
 * might help, which is what makes the job runner retry it.
 */
export async function runDraft(
  projectId: string,
  deps: DraftDeps,
): Promise<DraftOutcome> {
  const p = await db.query.project.findFirst({
    where: (t, { and, eq, isNull }) =>
      and(eq(t.id, projectId), isNull(t.deletedAt)),
  })
  if (!p || p.status !== 'drafting') return 'skipped'
  if ((await db.$count(scene, eq(scene.projectId, projectId))) > 0) {
    return 'skipped'
  }

  const images = await deps.loadPhotos(projectId)
  if (images.length === 0) throw new DraftError('no_photo', 'No source photo')

  const raw = await deps.provider.draft({
    images,
    brief: p.brief,
    mode: p.mode,
    platform: p.analysis.platform,
    tone: p.analysis.tone,
  })
  const draft = normalizeDraft(raw)

  if (!draft.usable) {
    console.warn(`draft ${projectId}: photo refused: ${draft.problem}`)
    await markFailed(projectId, 'unusable_photo')
    return 'unusable'
  }

  const patch: Record<string, unknown> = {
    label: draft.label,
    category: draft.category,
    omittedClaims: draft.omittedClaims,
  }
  if (draft.brandName) patch.brandName = draft.brandName

  return db.transaction(async (tx) => {
    // Lock, then look again: another run may have finished while the model
    // was thinking.
    const [locked] = await tx
      .select({ status: project.status, title: project.title })
      .from(project)
      .where(and(eq(project.id, projectId), isNull(project.deletedAt)))
      .for('update')
    if (!locked || locked.status !== 'drafting') return 'skipped'
    if ((await tx.$count(scene, eq(scene.projectId, projectId))) > 0) {
      return 'skipped'
    }

    await tx
      .insert(scene)
      .values(
        draft.scenes.map((s, position) => ({ projectId, position, ...s })),
      )
    await tx
      .update(project)
      .set({
        status: 'ready',
        failureReason: null,
        // Merge, so answers the user gave while waiting (name, platform) stay.
        analysis: sql`${project.analysis} || ${JSON.stringify(patch)}::jsonb`,
        ...(locked.title === 'Untitled ad'
          ? { title: titleFromLabel(draft.label).slice(0, 48) }
          : {}),
      })
      .where(eq(project.id, projectId))
    return 'saved'
  })
}
