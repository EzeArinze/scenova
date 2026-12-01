import { TrashlistDivide } from '#/routes/_authenticated/dashboard/trash/-compoenents/trash-list'

export function TrashListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading Trash"
      className={`${TrashlistDivide} my-6`}
    >
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="flex min-h-22 items-center gap-4 px-3">
          <div className="size-11 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
          <div className="h-4 w-1/2 max-w-64 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  )
}
