// Turns the model's raw JSON into something safe to store. The model is not
// trusted: shape is checked, text is trimmed and shortened, seconds are forced
// into the engine's range, and anything unusable is an error the job can retry.

import { MAX_SCENE_SECONDS, MIN_SCENE_SECONDS } from '#/utils/projects'
import z from 'zod'

export const MIN_SCENES = 3
export const MAX_SCENES_DRAFTED = 5

export type DraftErrorCode =
  | 'busy' // the provider is rate limiting us
  | 'error' // provider down or another passing failure
  | 'bad_output' // the model answered, but not in a usable shape
  | 'no_photo' // nothing to draft from
  | 'config' // missing key, wrong model name: retrying cannot help

export class DraftError extends Error {
  constructor(
    public code: DraftErrorCode,
    message: string,
  ) {
    super(message)
    this.name = 'DraftError'
  }
  /** False when trying again cannot change the result. */
  get retryable() {
    return this.code !== 'no_photo' && this.code !== 'config'
  }
}

const rawSchema = z.object({
  usable: z.boolean(),
  problem: z.string().default(''),
  label: z.string().default(''),
  brandName: z.string().default(''),
  category: z.string().default(''),
  omittedClaims: z.array(z.string()).default([]),
  scenes: z
    .array(
      z.object({
        title: z.string(),
        visual: z.string(),
        spokenLine: z.string(),
        caption: z.string().default(''),
        seconds: z.number().finite(),
      }),
    )
    .default([]),
})

export type DraftScene = {
  title: string
  visual: string
  spokenLine: string
  caption: string
  seconds: number
}

export type NormalizedDraft =
  | { usable: false; problem: string }
  | {
      usable: true
      label: string
      brandName: string
      category: string
      omittedClaims: string[]
      scenes: DraftScene[]
    }

const clip = (s: string, max: number) => s.trim().slice(0, max)

export function clampSeconds(n: number) {
  return Math.min(MAX_SCENE_SECONDS, Math.max(MIN_SCENE_SECONDS, Math.round(n)))
}

export function normalizeDraft(raw: unknown): NormalizedDraft {
  const parsed = rawSchema.safeParse(raw)
  if (!parsed.success) {
    throw new DraftError('bad_output', 'The model answer had the wrong shape')
  }
  const d = parsed.data

  // Everything else the model wrote about an unusable photo is ignored: it can
  // be nonsense, and the user is shown a fixed message instead.
  if (!d.usable) return { usable: false, problem: clip(d.problem, 300) }

  const label = clip(d.label, 120)
  if (!label) throw new DraftError('bad_output', 'No product label')

  const scenes = d.scenes.slice(0, MAX_SCENES_DRAFTED).map((s) => ({
    title: clip(s.title, 60),
    visual: clip(s.visual, 400),
    spokenLine: clip(s.spokenLine, 300),
    caption: clip(s.caption, 80),
    seconds: clampSeconds(s.seconds),
  }))

  if (scenes.length < MIN_SCENES) {
    throw new DraftError('bad_output', 'Too few scenes')
  }
  if (scenes.some((s) => !s.title || !s.visual || !s.spokenLine)) {
    throw new DraftError('bad_output', 'A scene was missing text')
  }

  return {
    usable: true,
    label,
    brandName: clip(d.brandName, 80),
    category: clip(d.category, 80),
    omittedClaims: d.omittedClaims
      .map((c) => clip(c, 160))
      .filter(Boolean)
      .slice(0, 10),
    scenes,
  }
}
