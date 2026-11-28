import type { Scene } from './project-types'

type SceneActions = {
  onSeconds: (seconds: number) => void
  onMove: (direction: -1 | 1) => void
  onDuplicate: () => void
  onDelete: () => void
  onLine: (line: string) => void
  onChangeRequest?: (instruction: string) => void
}

export type SceneCardProps = {
  scene: Scene
  index: number
  rangeLabel: string
  speakerLabel: string
  canMoveUp: boolean
  canMoveDown: boolean
  canDelete: boolean
  actions: SceneActions
}
