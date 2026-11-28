import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Pencil } from 'lucide-react'
import type { SceneCardProps } from '#/types/scene'
import { IconButton } from '../../../-components/icon-button'

type SceneLineProps = {
  n: number
  speakerLabel: string
  line: string
  onLine: SceneCardProps['actions']['onLine']
}

export function SceneLine({ n, speakerLabel, line, onLine }: SceneLineProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(line)

  function save() {
    setEditing(false)
    if (draft.trim() !== line) onLine(draft.trim())
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      save()
    }
    if (e.key === 'Escape') {
      setDraft(line)
      setEditing(false)
    }
  }

  return (
    <div className="flex items-start gap-2.5 rounded-xl bg-muted/60 py-2.5 pr-2 pl-3.5">
      <div className="min-w-0 flex-1">
        <div className="mb-0.5 text-xs text-muted-foreground">
          {speakerLabel}
        </div>
        {editing ? (
          <textarea
            autoFocus
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={save}
            onKeyDown={onKeyDown}
            aria-label={`${speakerLabel}, scene ${n}`}
            className="block w-full resize-none bg-transparent text-sm outline-none"
          />
        ) : (
          <div className="text-sm">
            {line ? (
              `“${line}”`
            ) : (
              <span className="text-muted-foreground">Nothing said yet</span>
            )}
          </div>
        )}
      </div>
      <IconButton
        aria-label={`Edit what is said in scene ${n}`}
        onClick={() => {
          setDraft(line)
          setEditing(true)
        }}
      >
        <Pencil aria-hidden className="size-4" />
      </IconButton>
    </div>
  )
}
