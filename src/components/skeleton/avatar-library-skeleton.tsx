import { avatar_library_grid } from '#/routes/_authenticated/dashboard/avatar/-components/avatar-library'

export function AvatarLibrarySkeleton() {
  return (
    <div role="status" aria-label="Loading avatars" className="py-6">
      <div className="mb-6 flex flex-col gap-2">
        <div className="h-8 w-32 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
        <div className="h-4 w-56 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
      </div>
      <div className={avatar_library_grid}>
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="flex flex-col gap-3">
            <div className="aspect-square animate-pulse rounded-2xl bg-muted motion-reduce:animate-none" />
            <div className="h-4 w-2/3 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
          </div>
        ))}
      </div>
    </div>
  )
}
