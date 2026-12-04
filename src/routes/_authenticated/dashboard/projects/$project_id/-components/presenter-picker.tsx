import { Ban, Check, Plus } from 'lucide-react'
import { cn } from 'cn'
import { Button } from '@/components/ui/button'
import type { Presenter } from '#/types/project-types'

const CARD =
  'relative flex min-h-[168px] w-[150px] flex-col items-center rounded-[18px] border p-3 pt-4 transition-[scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]'

export function PresenterPicker({
  options,
  value,
  onChange,
  onAdd,
}: {
  options: Presenter[]
  value: string | null
  onChange: (id: string | null) => void
  onAdd?: () => void
}) {
  return (
    <div className="flex flex-col gap-4">
      {options.length === 0 && onAdd && (
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-muted-foreground">
            Add a photo of the person who will present your ad.
          </p>
          <Button type="button" variant="secondary" onClick={onAdd}>
            <Plus aria-hidden className="size-4" />
            Add an avatar
          </Button>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {options.map((p) => {
          const selected = p.id === value
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(p.id)}
              className={cn(
                CARD,
                'bg-card',
                selected
                  ? 'border-primary ring-[3px] ring-primary/25'
                  : 'border-border',
              )}
            >
              {p.imageUrl ? (
                <img
                  src={p.imageUrl}
                  alt=""
                  className="block size-18 rounded-full object-cover"
                />
              ) : (
                <span
                  aria-hidden
                  className="relative block size-18 overflow-hidden rounded-full"
                  style={{ background: p.gradient }}
                >
                  <svg
                    viewBox="0 0 72 72"
                    className="absolute inset-0 size-full"
                  >
                    <circle
                      cx="36"
                      cy="28"
                      r="12"
                      fill="rgba(255,255,255,0.88)"
                    />
                    <path
                      d="M10 72C10 50 62 50 62 72Z"
                      fill="rgba(255,255,255,0.88)"
                    />
                  </svg>
                </span>
              )}
              {selected && (
                <span className="absolute top-2.5 right-2.5 grid size-5.5 place-items-center rounded-full bg-primary text-primary-foreground">
                  <Check aria-hidden className="size-3" />
                </span>
              )}
              <span className="mt-2.5 text-sm font-bold">{p.name}</span>
              <span className="text-center text-xs text-muted-foreground">
                {p.vibe}
              </span>
            </button>
          )
        })}

        {options.length > 0 && onAdd && (
          <button
            type="button"
            onClick={onAdd}
            className={cn(
              CARD,
              'justify-center gap-2.5 border-dashed border-border text-[13px] font-semibold text-muted-foreground',
            )}
          >
            <Plus aria-hidden className="size-5.5" />
            Add avatar
          </button>
        )}

        <button
          type="button"
          aria-pressed={value === null}
          onClick={() => onChange(null)}
          className={cn(
            CARD,
            'justify-center gap-2.5 border-dashed text-[13px] font-semibold',
            value === null
              ? 'border-primary bg-primary/10 text-foreground'
              : 'border-border text-muted-foreground',
          )}
        >
          <Ban aria-hidden className="size-5.5" />
          No presenter
        </button>
      </div>
    </div>
  )
}
