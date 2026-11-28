import { Link } from '@tanstack/react-router'
import { cn } from 'cn'
import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useTrashProject } from '#/features/mutations/use-trash-project'
import type { ProjectListItem } from '#/features/querries.ts/get-projects-query'

const STATUS: Record<
  ProjectListItem['status'],
  { label: string; tone: string }
> = {
  drafting: { label: 'Drafting', tone: 'bg-muted text-muted-foreground' },
  ready: { label: 'Draft', tone: 'bg-muted text-muted-foreground' },
  generating: { label: 'Rendering', tone: 'bg-primary/15 text-primary' },
  done: { label: 'Ready', tone: 'bg-primary text-primary-foreground' },
  failed: { label: 'Failed', tone: 'bg-destructive/15 text-destructive' },
}

const MODE: Record<ProjectListItem['mode'], string> = {
  photo: 'Photo ad',
  ugc: 'UGC ad',
  template: 'Template ad',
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
  const title = project.title || 'Untitled ad'
  // Stays true after success until the card leaves the list.
  const busy = trash.isPending || trash.isSuccess

  return (
    <article className="relative flex h-full flex-col gap-4 rounded-3xl border border-border bg-card p-5 [@media(hover:hover)_and_(pointer:fine)]:hover:border-primary/50">
      <div className="flex items-start justify-between gap-3">
        <h2 className="line-clamp-2 min-w-0 font-semibold wrap-break-word">
          {/* The ::after layer makes the whole card open the project. */}
          <Link
            to="/dashboard/projects/$project_id"
            params={{ project_id: project.id }}
            className="outline-none after:absolute after:inset-0 after:rounded-3xl focus-visible:after:ring-2 focus-visible:after:ring-primary"
          >
            {title}
          </Link>
        </h2>
        <span
          className={cn(
            'shrink-0 rounded-full px-2.5 py-1 text-xs font-medium',
            status.tone,
          )}
        >
          {status.label}
        </span>
      </div>

      <div className="mt-auto flex min-h-9 items-center justify-between gap-3 text-sm text-muted-foreground">
        {confirming ? (
          <>
            <span>Move to Trash?</span>
            <span className="relative z-10 flex gap-2">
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
                disabled={busy}
                onClick={() => trash.mutate(project.id)}
                className={cn(button, 'bg-destructive/15 text-destructive')}
              >
                {busy ? 'Moving' : 'Move'}
              </button>
            </span>
          </>
        ) : (
          <>
            <span>
              {MODE[project.mode]},{' '}
              {dateFormat.format(new Date(project.createdAt))}
            </span>
            {project.status !== 'generating' && (
              <button
                type="button"
                aria-label={`Move ${title} to Trash`}
                onClick={() => setConfirming(true)}
                className={cn(
                  button,
                  'relative z-10 p-2 [@media(hover:hover)_and_(pointer:fine)]:hover:text-destructive',
                )}
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            )}
          </>
        )}
      </div>
    </article>
  )
}
