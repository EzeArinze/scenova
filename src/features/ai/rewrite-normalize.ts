import { z } from 'zod'
import { MAX_SCENE_SECONDS, MIN_SCENE_SECONDS } from '#/utils/projects'
import { DraftError } from './error'
import type { RewriteScene } from './rewrite-prompt'

const text = (max: number) =>
  z.string().transform((s) => s.trim().slice(0, max))

const claims = z
  .array(z.string())
  .default([])
  .transform((list) => list.map((c) => c.trim().slice(0, 200)).filter(Boolean))

const answer = z.object({
  applied: z.boolean(),
  problem: z.string().default(''),
  omittedClaims: claims,
  scene: z.unknown(),
})

const sceneShape = z.object({
  title: text(80),
  visual: text(2000).pipe(z.string().min(1)),
  spokenLine: text(1000),
  caption: text(120),
  seconds: z.number(),
})

export type Rewrite =
  | { applied: true; scene: RewriteScene; omittedClaims: string[] }
  | { applied: false; problem: string; omittedClaims: string[] }

export function normalizeRewrite(raw: unknown): Rewrite {
  const bad = () => new DraftError('bad_output', 'Unusable rewrite answer')
  const parsed = answer.safeParse(raw)
  if (!parsed.success) throw bad()
  const { applied, problem, omittedClaims } = parsed.data

  if (!applied) {
    return {
      applied,
      problem: problem.trim().slice(0, 300) || 'That change couldn’t be made.',
      omittedClaims,
    }
  }

  const scene = sceneShape.safeParse(parsed.data.scene)
  if (!scene.success) throw bad()
  const seconds = Math.min(
    MAX_SCENE_SECONDS,
    Math.max(MIN_SCENE_SECONDS, Math.round(scene.data.seconds)),
  )
  return { applied, omittedClaims, scene: { ...scene.data, seconds } }
}
