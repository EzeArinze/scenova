import { motion } from 'motion/react'
import { EASE_OUT } from '#/utils/dashboard-contants'
import type { SceneCardProps } from '#/types/scene'
import { ChangeSceneForm } from '../$project_id/-components/scene-card-form'
import { SceneLengthControl } from '../$project_id/-components/scene-length-control'
import { SceneLine } from '../$project_id/-components/scene-line'
import { SceneStill } from './scene-still'
import { SceneToolbar } from '../$project_id/-components/scene-toolbar'

export function SceneCard({
  scene,
  index,
  rangeLabel,
  speakerLabel,
  canMoveUp,
  canMoveDown,
  canDelete,
  actions,
}: SceneCardProps) {
  const n = index + 1

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22, ease: EASE_OUT }}
      className="relative flex flex-wrap gap-4.5 rounded-[20px] border border-border bg-card p-4"
    >
      <div className="relative shrink-0">
        <SceneStill
          kind={scene.still}
          index={index}
          label={`Preview still for scene ${n}`}
          className="h-42.5 w-24 rounded-[14px]"
        />
        <span className="absolute top-2 left-2 grid size-6 place-items-center rounded-full bg-black/60 text-xs font-bold text-white">
          {n}
        </span>
      </div>

      <div className="flex min-w-0 flex-[1_1_20rem] flex-col gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
          <h3 className="text-base font-bold">{scene.title}</h3>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground tabular-nums">
            {rangeLabel}
          </span>
          <div className="flex-1" />
          <SceneLengthControl
            n={n}
            seconds={scene.seconds}
            onSeconds={actions.onSeconds}
          />
        </div>

        <p className="text-sm leading-relaxed text-foreground/90">
          {scene.action}
        </p>

        <SceneLine
          n={n}
          speakerLabel={speakerLabel}
          line={scene.line}
          onLine={actions.onLine}
        />

        {scene.caption && (
          <div className="flex items-center gap-2.5 text-[13px]">
            <span className="text-muted-foreground">On screen</span>
            <span className="rounded-lg bg-muted px-2.5 py-1 font-semibold">
              {scene.caption}
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          <ChangeSceneForm
            n={n}
            updating={scene.updating}
            onChangeRequest={actions.onChangeRequest}
          />
          <SceneToolbar
            n={n}
            canMoveUp={canMoveUp}
            canMoveDown={canMoveDown}
            canDelete={canDelete}
            onMove={actions.onMove}
            onDuplicate={actions.onDuplicate}
            onDelete={actions.onDelete}
          />
        </div>
      </div>

      {scene.updating && (
        <div
          role="status"
          className="absolute inset-0 grid place-items-center rounded-[20px] bg-background/70 text-sm font-semibold"
        >
          Updating scene {n}…
        </div>
      )}
    </motion.article>
  )
}
