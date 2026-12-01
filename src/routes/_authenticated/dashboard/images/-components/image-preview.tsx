import type { ImageItem } from '#/features/querries.ts/image-query'
import { Link } from '@tanstack/react-router'
import { ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react'
import { useEffect, useRef } from 'react'

// Fixed locale and zone, so server and browser print the same text.
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

export function imageLabel(image: ImageItem) {
  const kind = image.kind === 'still' ? 'Scene still' : 'Product photo'
  return `${kind}, ${dateFormat.format(new Date(image.createdAt))}`
}

const button =
  'flex items-center gap-2 rounded-full bg-muted p-2.5 text-sm font-medium transition-[scale] duration-150 active:scale-[0.97] disabled:opacity-40'

type Props = {
  image: ImageItem
  onClose: () => void
  onPrevious?: () => void
  onNext?: () => void
}

export function ImagePreview({ image, onClose, onPrevious, onNext }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  // A modal dialog traps focus and closes on Escape.
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const label = imageLabel(image)

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      // A click on the dialog element itself is a click on the backdrop.
      onClick={(event) => {
        if (event.target === event.currentTarget) ref.current?.close()
      }}
      onKeyDown={(event) => {
        if (event.key === 'ArrowLeft') onPrevious?.()
        if (event.key === 'ArrowRight') onNext?.()
      }}
      className="m-auto w-[min(56rem,calc(100vw-2rem))] rounded-3xl border border-border bg-background p-0 text-foreground backdrop:bg-black/80"
    >
      <div className="flex flex-col gap-4 p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="min-w-0 truncate text-sm text-muted-foreground">
            {label}
          </p>
          <button
            type="button"
            aria-label="Close preview"
            onClick={() => ref.current?.close()}
            className={button}
          >
            <X className="size-4" aria-hidden />
          </button>
        </div>

        <img
          key={image.id}
          src={image.url}
          alt={label}
          className="h-[65vh] w-full rounded-2xl bg-muted object-contain"
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="Previous image"
              disabled={!onPrevious}
              onClick={onPrevious}
              className={button}
            >
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Next image"
              disabled={!onNext}
              onClick={onNext}
              className={button}
            >
              <ChevronRight className="size-4" aria-hidden />
            </button>
          </div>

          <div className="flex gap-2">
            {image.projectId && (
              <Link
                to="/dashboard/projects/$project_id"
                params={{ project_id: image.projectId }}
                className={`${button} px-4`}
              >
                Open project
              </Link>
            )}
            <a
              href={image.url}
              target="_blank"
              rel="noreferrer"
              className={`${button} px-4`}
            >
              <ExternalLink className="size-4" aria-hidden />
              Original
            </a>
          </div>
        </div>
      </div>
    </dialog>
  )
}
