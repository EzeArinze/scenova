import {
  withAnalysis,
  withLine,
  withMoved,
  withoutScene,
  withPresenter,
  withSeconds,
} from '#/helpers/catch-patches'
import type { Platform, Tone } from '#/types/project-types'
import { updateScene } from '#/features/server/scene/update-scene'
import { moveScene } from '#/features/server/scene/move-scene'
import { deleteScene } from '#/features/server/scene/delete-scene'
import { duplicateScene } from '#/features/server/scene/duplicate-scene'
import { addScene } from '#/features/server/scene/add-scene'
import {
  setProjectPresenter,
  updateProjectAnalysis,
} from '#/features/server/projects/update_project'
import { useEdit } from '..'
import { useRewrite } from './use-rewrite'

type Answers = {
  platform?: Platform | null
  tone?: Tone | null
  questionsDone?: boolean
  productName?: string
  confirmed?: boolean
}

export function useProjectActions(projectId: string) {
  const rewrite = useRewrite(projectId)

  const seconds = useEdit(
    projectId,
    (v: { sceneId: string; seconds: number }) =>
      updateScene({ data: { id: v.sceneId, seconds: v.seconds } }),
    (d, v) => withSeconds(d, v.sceneId, v.seconds),
  )

  const line = useEdit(
    projectId,
    (v: { sceneId: string; line: string }) =>
      updateScene({ data: { id: v.sceneId, spokenLine: v.line } }),
    (d, v) => withLine(d, v.sceneId, v.line),
  )

  const move = useEdit(
    projectId,
    (v: { sceneId: string; direction: 'up' | 'down' }) =>
      moveScene({ data: { id: v.sceneId, direction: v.direction } }),
    (d, v) => withMoved(d, v.sceneId, v.direction),
  )

  const remove = useEdit(
    projectId,
    (v: { sceneId: string }) => deleteScene({ data: { sceneId: v.sceneId } }),
    (d, v) => withoutScene(d, v.sceneId),
  )

  const duplicate = useEdit(projectId, (v: { sceneId: string }) =>
    duplicateScene({ data: { sceneId: v.sceneId } }),
  )

  const add = useEdit(projectId, (_v: void) =>
    addScene({ data: { projectId } }),
  )

  const analysis = useEdit(
    projectId,
    (v: Answers) => updateProjectAnalysis({ data: { projectId, ...v } }),
    (d, v) => withAnalysis(d, v),
  )

  const presenter = useEdit(
    projectId,
    (v: { presenterId: string | null }) =>
      setProjectPresenter({ data: { projectId, presenterId: v.presenterId } }),
    (d, v) => withPresenter(d, v.presenterId),
  )

  return {
    // Scenes
    setSceneSeconds: (sceneId: string, s: number) =>
      seconds.mutate({ sceneId, seconds: s }),

    setSceneLine: (sceneId: string, text: string) =>
      line.mutate({ sceneId, line: text }),

    moveScene: (sceneId: string, direction: -1 | 1) =>
      move.mutate({ sceneId, direction: direction === -1 ? 'up' : 'down' }),

    deleteScene: (sceneId: string) => remove.mutate({ sceneId }),

    duplicateScene: (sceneId: string) => duplicate.mutate({ sceneId }),

    addScene: () => add.mutate(),

    rewriteScene: (sceneId: string, instruction: string) =>
      rewrite.mutate({ sceneId, instruction }),

    rewritingIds: rewrite.pendingIds,

    // Drafting-screen answers
    updateBrief: (next: Pick<Answers, 'platform' | 'tone' | 'questionsDone'>) =>
      analysis.mutate(next),

    updateAnalysis: (next: Pick<Answers, 'productName' | 'confirmed'>) =>
      analysis.mutate(next),

    // Presenter (null = no presenter)
    setPresenter: (presenterId: string | null) =>
      presenter.mutate({ presenterId }),
  }
}
