import { cn } from 'cn'
import { Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { EditAvatarDialog } from '#/components/avatars/edit-avatar-dialog'
import { useDeletePresenter } from '#/features/mutations/presenter/use-delete-presenter'
import type { Presenter } from '#/types/project-types'
import { Button } from '#/components/ui/button'

const button =
  'rounded-full px-3 py-1.5 text-sm font-medium transition-[scale] duration-150 active:scale-[0.97] disabled:opacity-50'

export function AvatarTile({ avatar }: { avatar: Presenter }) {
  const [confirming, setConfirming] = useState(false)
  const [editing, setEditing] = useState(false)

  const remove = useDeletePresenter(avatar.id)

  const busy = remove.isPending || remove.isSuccess

  return (
    <article className="group flex flex-col gap-3">
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-muted">
        {avatar.imageUrl ? (
          <img
            src={avatar.imageUrl}
            alt=""
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
          />
        ) : (
          <span
            aria-hidden
            className="relative block size-full"
            style={{ background: avatar.gradient }}
          >
            <svg viewBox="0 0 72 72" className="absolute inset-0 size-full">
              <circle cx="36" cy="28" r="12" fill="rgba(255,255,255,0.88)" />
              <path
                d="M10 72C10 50 62 50 62 72Z"
                fill="rgba(255,255,255,0.88)"
              />
            </svg>
          </span>
        )}

        {!confirming && (
          <div
            className={cn(
              'absolute top-2 right-2 flex gap-2 transition-opacity duration-150',
              // Hidden until hover on mouse devices. Always shown on touch.
              '[@media(hover:hover)_and_(pointer:fine)]:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-focus-within:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100',
            )}
          >
            <Button
              type="button"
              variant="ghost"
              aria-label={`Edit ${avatar.name}`}
              onClick={() => setEditing(true)}
              className="grid size-9 place-items-center rounded-full bg-background/80 text-foreground backdrop-blur transition-[scale] duration-150 active:scale-[0.97]"
            >
              <Pencil className="size-4" aria-hidden />
            </Button>
            <Button
              type="button"
              variant="ghost"
              aria-label={`Delete ${avatar.name}`}
              onClick={() => setConfirming(true)}
              className="grid size-9 place-items-center rounded-full bg-background/80 text-foreground backdrop-blur transition-[scale] duration-150 active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:text-destructive hover:bg-destructive/60"
            >
              <Trash2 className="size-4" aria-hidden />
            </Button>
          </div>
        )}
      </div>

      {confirming ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm">Delete {avatar.name}?</p>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="ghost"
              autoFocus
              disabled={busy}
              onClick={() => setConfirming(false)}
              className={cn(button, 'bg-muted')}
            >
              Keep
            </Button>
            <Button
              variant="destructive"
              type="button"
              disabled={busy}
              onClick={() => remove.mutate()}
              className={cn(button, 'bg-destructive/15 text-destructive')}
            >
              {busy ? 'Deleting' : 'Delete'}
            </Button>
          </div>
        </div>
      ) : (
        <div className="min-w-0">
          <h2 className="truncate font-medium">{avatar.name}</h2>
          <p className="truncate text-sm text-muted-foreground">
            {avatar.vibe || 'No description'}
          </p>
        </div>
      )}
      {editing && (
        <EditAvatarDialog avatar={avatar} onClose={() => setEditing(false)} />
      )}
    </article>
  )
}
