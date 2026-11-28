import { Minus, Plus } from 'lucide-react'
import { MAX_SCENE_SECONDS, MIN_SCENE_SECONDS } from '#/utils/projects'
import type { SceneCardProps } from '#/types/scene'

const STEP_BUTTON =
  'grid size-9 place-items-center rounded-full text-muted-foreground transition-[scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] disabled:opacity-35'

type SceneLengthControlProps = {
  n: number
  seconds: number
  onSeconds: SceneCardProps['actions']['onSeconds']
}

export function SceneLengthControl({
  n,
  seconds,
  onSeconds,
}: SceneLengthControlProps) {
  return (
    <div
      role="group"
      aria-label={`Length of scene ${n}`}
      className="flex h-11 items-center gap-0.5 rounded-full border border-border bg-background px-1"
    >
      <button
        type="button"
        onClick={() => onSeconds(seconds - 1)}
        disabled={seconds <= MIN_SCENE_SECONDS}
        aria-label={`Make scene ${n} shorter`}
        className={STEP_BUTTON}
      >
        <Minus aria-hidden className="size-4" />
      </button>
      <span className="min-w-8.5 text-center text-[13px] font-bold tabular-nums">
        {seconds}s
      </span>
      <button
        type="button"
        onClick={() => onSeconds(seconds + 1)}
        disabled={seconds >= MAX_SCENE_SECONDS}
        aria-label={`Make scene ${n} longer`}
        className={STEP_BUTTON}
      >
        <Plus aria-hidden className="size-4" />
      </button>
    </div>
  )
}
