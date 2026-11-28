import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import type { SceneCardProps } from '#/types/scene'
import { IconButton } from '../../../-components/icon-button'

type ChangeSceneFormProps = {
  /** Scene number, starting at 1. */
  n: number
  updating: boolean
  onChangeRequest: SceneCardProps['actions']['onChangeRequest']
}

export function ChangeSceneForm({
  n,
  updating,
  onChangeRequest,
}: ChangeSceneFormProps) {
  const [instruction, setInstruction] = useState('')
  const unavailable = updating || !onChangeRequest

  function submit(e: FormEvent) {
    e.preventDefault()
    const text = instruction.trim()
    if (!text || updating || !onChangeRequest) return
    onChangeRequest(text)
    setInstruction('')
  }

  return (
    <form onSubmit={submit} className="contents">
      <label className="block min-w-0 flex-[1_1_12rem]">
        <span className="sr-only">Change scene {n}</span>
        <input
          type="text"
          maxLength={300}
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
          disabled={unavailable}
          placeholder={
            onChangeRequest
              ? 'Change this scene… e.g. make it funnier'
              : 'Rewriting with AI is coming soon'
          }
          className="h-11 w-full rounded-xl border border-border bg-background px-3.5 text-base outline-none placeholder:text-muted-foreground focus-visible:border-foreground/25 md:text-sm"
        />
      </label>
      <IconButton
        type="submit"
        aria-label={`Apply change to scene ${n}`}
        disabled={!instruction.trim() || unavailable}
        className="bg-primary/20 text-primary"
      >
        <ArrowRight aria-hidden className="size-4" />
      </IconButton>
    </form>
  )
}
