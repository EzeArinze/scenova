import { ChevronDown, ChevronUp, Copy, Trash2 } from 'lucide-react'
import type { SceneCardProps } from '#/types/scene'
import { IconButton } from '../../../-components/icon-button'

type SceneToolbarProps = Pick<
  SceneCardProps,
  'canMoveUp' | 'canMoveDown' | 'canDelete'
> &
  Pick<SceneCardProps['actions'], 'onMove' | 'onDuplicate' | 'onDelete'> & {
    n: number
  }

export function SceneToolbar({
  n,
  canMoveUp,
  canMoveDown,
  canDelete,
  onMove,
  onDuplicate,
  onDelete,
}: SceneToolbarProps) {
  return (
    <>
      <IconButton
        aria-label={`Move scene ${n} up`}
        disabled={!canMoveUp}
        onClick={() => onMove(-1)}
      >
        <ChevronUp aria-hidden className="size-4" />
      </IconButton>
      <IconButton
        aria-label={`Move scene ${n} down`}
        disabled={!canMoveDown}
        onClick={() => onMove(1)}
      >
        <ChevronDown aria-hidden className="size-4" />
      </IconButton>
      <IconButton aria-label={`Duplicate scene ${n}`} onClick={onDuplicate}>
        <Copy aria-hidden className="size-4" />
      </IconButton>
      <IconButton
        aria-label={`Delete scene ${n}`}
        disabled={!canDelete}
        onClick={onDelete}
      >
        <Trash2 aria-hidden className="size-4" />
      </IconButton>
    </>
  )
}
