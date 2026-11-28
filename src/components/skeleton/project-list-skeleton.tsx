import { liststyle } from '#/routes/_authenticated/dashboard/projects/-components/project-list'

export function ProjectListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading projects"
      className={`${liststyle} my-6`}
    >
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="flex min-h-22 items-center gap-4 px-3">
          <div className="size-11 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
          <div className="h-4 w-1/2 max-w-64 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  )
}
