import { AnimatePresence, motion } from 'motion/react'
import { Plus } from 'lucide-react'
import { creditsFor, formatTime } from '#/utils/projects'
import { PageHeading, ProjectGrid } from './project-grid'
import { useProjectActions } from '#/features/mutations/project/use-project-actions'
import type { Presenter, Project } from '#/types/project-types'
import { rise, stagger } from '#/utils/dashboard-contants'
import { PresenterPicker } from '../$project_id/-components/presenter-picker'
import { SceneCard } from '../$project_id/-components/scene-card'
import { BriefCard, FormatCard, GenerateCard } from './side-panel'
import { OmittedClaimsNote } from './omitted-claims-note'
import { useState } from 'react'
import { AddAvatarDialog } from '#/components/avatars/add-avatar-dialog'
import { MAX_PRESENTERS } from '#/features/server/avatar'

export function StoryboardView({
  project,
  presenters,
  onGenerate,
}: {
  project: Project
  presenters: Presenter[]
  onGenerate: () => void
}) {
  const { scenes } = project
  const api = useProjectActions(project.id)

  const [addingAvatar, setAddingAvatar] = useState(false)

  const presenter = presenters.find((p) => p.id === project.presenterId) ?? null

  const totalSeconds = scenes.reduce((sum, s) => sum + s.seconds, 0)
  const credits = creditsFor(totalSeconds, project.versions)
  const showPresenterPicker = project.mode === 'ugc'

  let elapsed = 0
  const ranges = scenes.map((s) => {
    const start = elapsed
    elapsed += s.seconds
    return `${formatTime(start)} – ${formatTime(elapsed)}`
  })

  return (
    <motion.div variants={stagger} initial="hidden" animate="show">
      <ProjectGrid
        main={
          <>
            <PageHeading
              title="Here's your storyboard"
              subtitle="Read it through and change anything that feels off. Nothing is charged until you press Generate."
            />

            {showPresenterPicker && (
              <motion.section variants={rise} aria-labelledby="who-presents">
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3">
                  <h2 id="who-presents" className="text-base font-bold">
                    Who presents?
                  </h2>
                  <span className="text-[13px] text-muted-foreground">
                    Suggested for your product
                  </span>
                </div>
                <PresenterPicker
                  options={presenters}
                  value={project.presenterId}
                  onChange={api.setPresenter}
                  onAdd={
                    presenters.length < MAX_PRESENTERS
                      ? () => setAddingAvatar(true)
                      : undefined
                  }
                />
                {addingAvatar && (
                  <AddAvatarDialog
                    onClose={() => setAddingAvatar(false)}
                    onCreated={(id) => api.setPresenter(id)}
                  />
                )}
              </motion.section>
            )}

            <motion.section variants={rise} aria-labelledby="scenes-heading">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h2 id="scenes-heading" className="text-base font-bold">
                  Scenes
                  <span className="ml-1.5 font-medium text-muted-foreground">
                    {scenes.length} {scenes.length === 1 ? 'scene' : 'scenes'} ·{' '}
                    {totalSeconds}s
                  </span>
                </h2>
                <button
                  type="button"
                  onClick={api.addScene}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-border px-4 text-[13px] font-semibold transition-[scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]"
                >
                  <Plus aria-hidden className="size-4" />
                  Add scene
                </button>
              </div>

              <OmittedClaimsNote
                projectId={project.id}
                claims={project.analysis?.omittedClaims}
                className="mb-4"
              />

              <div className="flex flex-col gap-4">
                <AnimatePresence initial={false}>
                  {scenes.map((scene, i) => (
                    <SceneCard
                      key={scene.id}
                      scene={{
                        ...scene,
                        updating: api.rewritingIds.includes(scene.id),
                      }}
                      index={i}
                      rangeLabel={ranges[i]}
                      speakerLabel={
                        presenter ? `${presenter.name} says` : 'Voice-over'
                      }
                      canMoveUp={i > 0}
                      canMoveDown={i < scenes.length - 1}
                      canDelete={scenes.length > 1}
                      actions={{
                        onSeconds: (s) => api.setSceneSeconds(scene.id, s),
                        onMove: (d) => api.moveScene(scene.id, d),
                        onDuplicate: () => api.duplicateScene(scene.id),
                        onDelete: () => api.deleteScene(scene.id),
                        onLine: (line) => api.setSceneLine(scene.id, line),
                        onChangeRequest: (instruction) =>
                          api.rewriteScene(scene.id, instruction),
                      }}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </motion.section>
          </>
        }
        aside={
          <>
            <motion.div variants={rise}>
              <BriefCard project={project} />
            </motion.div>
            <motion.div variants={rise}>
              <FormatCard project={project} totalSeconds={totalSeconds} />
            </motion.div>
            <motion.div variants={rise}>
              <GenerateCard
                credits={credits}
                presenter={presenter}
                disabled={scenes.length === 0}
                onGenerate={onGenerate}
              />
            </motion.div>
          </>
        }
      />
    </motion.div>
  )
}
