import { Link } from '@tanstack/react-router'
import { cn } from 'cn'
import { Image, LayoutTemplate, Trash2, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useTrashProject } from '#/features/mutations/use-trash-project'
import type { ProjectListItem } from '#/features/querries.ts/get-projects-query'

const STATUS: Record<
  ProjectListItem['status'],
  { label: string; dot: string }
> = {
  drafting: {
    label: 'Drafting',
    dot: 'bg-muted-foreground animate-pulse motion-reduce:animate-none',
  },
  ready: { label: 'Draft', dot: 'bg-muted-foreground' },
  generating: {
    label: 'Rendering',
    dot: 'bg-primary animate-pulse motion-reduce:animate-none',
  },
  done: { label: 'Ready', dot: 'bg-primary' },
  failed: { label: 'Failed', dot: 'bg-destructive' },
}

const MODE: Record<
  ProjectListItem['mode'],
  { label: string; icon: typeof Image }
> = {
  photo: { label: 'Photo ad', icon: Image },
  ugc: { label: 'UGC ad', icon: UserRound },
  template: { label: 'Template ad', icon: LayoutTemplate },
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

export function ProjectCard({ project }: { project: ProjectListItem }) {
  const [confirming, setConfirming] = useState(false)
  const trash = useTrashProject()
  const status = STATUS[project.status]
  const { label: modeLabel, icon: ModeIcon } = MODE[project.mode]
  const title = project.title || 'Untitled ad'
  const date = dateFormat.format(new Date(project.createdAt))
  // Stays true after success until the row leaves the list.
  const busy = trash.isPending || trash.isSuccess

  return (
    <article className="group relative flex min-h-20 items-center gap-4 rounded-2xl px-3 py-3 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted/50">
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-primary">
        <ModeIcon className="size-5" aria-hidden />
      </span>

      <div className="min-w-0 flex-1">
        <h2 className="truncate font-medium">
          {/* The ::after layer makes the whole row open the project. */}
          <Link
            to="/dashboard/projects/$project_id"
            params={{ project_id: project.id }}
            className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-primary"
          >
            {title}
          </Link>
        </h2>
        <p className="truncate text-sm text-muted-foreground">
          {modeLabel}
          {/* Small screens: status moves here. */}
          {!confirming && <span className="sm:hidden">, {status.label}</span>}
        </p>
      </div>

      {confirming ? (
        <div className="relative z-10 flex shrink-0 items-center gap-2">
          <span className="hidden text-sm text-muted-foreground sm:inline">
            Move to Trash?
          </span>
          <button
            type="button"
            autoFocus
            disabled={busy}
            onClick={() => setConfirming(false)}
            className={cn(button, 'bg-muted text-foreground')}
          >
            Keep
          </button>
          <button
            type="button"
            aria-label={`Confirm moving ${title} to Trash`}
            disabled={busy}
            onClick={() => trash.mutate(project.id)}
            className={cn(button, 'bg-destructive/15 text-destructive')}
          >
            {busy ? 'Moving' : 'Move to Trash'}
          </button>
        </div>
      ) : (
        <>
          <span className="hidden w-28 shrink-0 items-center gap-2 text-sm sm:flex">
            <span
              className={cn('size-2 rounded-full', status.dot)}
              aria-hidden
            />
            {status.label}
          </span>
          <time
            dateTime={new Date(project.createdAt).toISOString()}
            className="hidden w-28 shrink-0 text-right text-sm text-muted-foreground tabular-nums md:block"
          >
            {date}
          </time>
          {/* Keeps the columns aligned when there is no button. */}
          <span className="flex w-9 shrink-0 justify-end">
            {project.status !== 'generating' && (
              <button
                type="button"
                aria-label={`Move ${title} to Trash`}
                onClick={() => setConfirming(true)}
                className={cn(
                  button,
                  'relative z-10 p-2 text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:hover:text-destructive focus-visible:opacity-100!',
                )}
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            )}
          </span>
        </>
      )}
    </article>
  )
}
