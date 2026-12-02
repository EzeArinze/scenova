import { createFileRoute } from '@tanstack/react-router'
import { Suspense } from 'react'
import { ProjectList } from './-components/project-list'
import { projectsListQuery } from '#/features/querries.ts/get-projects-query'
import { ProjectListSkeleton } from '#/components/skeleton/project-list-skeleton'
import { ProjectListError } from '#/components/project-list-error'
import { Search } from 'lucide-react'

export const Route = createFileRoute('/_authenticated/dashboard/projects/')({
  loader: ({ context }) => {
    void context.queryClient.infiniteQuery(projectsListQuery).catch(() => {})
  },
  component: RouteComponent,
  errorComponent: ProjectListError,
})

function RouteComponent() {
  return (
    <main className="flex flex-1 flex-col px-4 md:px-6">
      <div className="flex flex-col gap-6 py-6">
        <div className="space-x-2 flex items-center justify-between">
          <h1 className="font-display text-2xl">Projects</h1>
          <span className="flex items-center gap-2 rounded-full bg-muted px-3 py-1 text-sm font-medium text-muted-foreground">
            <Search className="size-4" /> Crl+K
          </span>
        </div>
        <Suspense fallback={<ProjectListSkeleton />}>
          <ProjectList />
        </Suspense>
      </div>
    </main>
  )
}
