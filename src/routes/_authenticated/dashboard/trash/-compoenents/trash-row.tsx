import { cn } from 'cn'
import { Image, LayoutTemplate, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useTrashActions } from '#/features/mutations/use-trash-actions'
import type { TrashItem } from '#/features/querries.ts/trash-queries'

const ICON: Record<TrashItem['mode'], typeof Image> = {
  photo: Image,
  ugc: UserRound,
  template: LayoutTemplate,
}

// Fixed locale and zone, so server and browser print the same text.
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

const button =
  'rounded-full px-3 py-1.5 text-sm font-medium transition-[scale] duration-150 active:scale-[0.97] disabled:opacity-50'

export function TrashRow({ project }: { project: TrashItem }) {
  const [confirming, setConfirming] = useState(false)
  const { restore, purge } = useTrashActions(project.id)
  const Icon = ICON[project.mode]
  const title = project.title || 'Untitled ad'
  const busy = restore.isPending || purge.isPending

  return (
    <article className="flex min-h-10 flex-wrap items-center gap-x-4 gap-y-2 px-3 py-3">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground">
        <Icon className="size-5" aria-hidden />
      </span>

      <div className="min-w-0 flex-1">
        <h2 className="truncate font-medium">{title}</h2>
        <p className="text-sm text-muted-foreground">
          {confirming
            ? "Delete forever? This can't be undone."
            : project.deletedAt &&
              `Trashed ${dateFormat.format(new Date(project.deletedAt))}`}
        </p>
      </div>

      {/* Wraps under the title on narrow screens. */}
      <div className="ml-auto flex gap-2">
        {confirming ? (
          <>
            <button
              key="keep"
              type="button"
              autoFocus
              disabled={busy}
              onClick={() => setConfirming(false)}
              className={cn(button, 'bg-muted')}
            >
              Keep
            </button>
            <button
              key="confirm"
              type="button"
              disabled={busy}
              onClick={() => purge.mutate()}
              className={cn(button, 'bg-destructive/15 text-destructive')}
            >
              {purge.isPending ? 'Deleting' : 'Delete forever'}
            </button>
          </>
        ) : (
          <>
            <button
              key="restore"
              type="button"
              aria-label={`Restore ${title}`}
              disabled={busy}
              onClick={() => restore.mutate()}
              className={cn(button, 'bg-muted')}
            >
              {restore.isPending ? 'Restoring' : 'Restore'}
            </button>
            <button
              key="delete"
              type="button"
              aria-label={`Delete ${title} forever`}
              disabled={busy}
              onClick={() => setConfirming(true)}
              className={cn(button, 'text-destructive')}
            >
              Delete forever
            </button>
          </>
        )}
      </div>
    </article>
  )
}
