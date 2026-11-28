export function ProjectListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading projects"
      className={`grid gap-4 sm:grid-cols-2 xl:grid-cols-3 px-4 py-6 md:px-6`}
    >
      {Array.from({ length: 6 }, (_, i) => (
        <div
          key={i}
          className="h-36 animate-pulse rounded-3xl bg-muted motion-reduce:animate-none"
        />
      ))}
    </div>
  )
}
