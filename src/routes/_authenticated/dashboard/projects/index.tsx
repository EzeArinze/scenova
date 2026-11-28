import { createFileRoute } from '@tanstack/react-router'
import { Suspense } from 'react'
import { ProjectList } from './-components/project-list'
import { projectsListQuery } from '#/features/querries.ts/get-projects-query'
import { ProjectListSkeleton } from '#/components/skeleton/project-list-skeleton'
import { ProjectListError } from '#/components/project-list-error'

export const Route = createFileRoute('/_authenticated/dashboard/projects/')({
  loader: ({ context }) => {
    // Not awaited: Suspense handles the waiting, the boundary handles errors.
    void context.queryClient.infiniteQuery(projectsListQuery).catch(() => {})
  },
  component: RouteComponent,
  errorComponent: ProjectListError,
})

function RouteComponent() {
  return (
    <main className="flex flex-1 flex-col px-4 md:px-6">
      <Suspense fallback={<ProjectListSkeleton />}>
        <ProjectList />
      </Suspense>
    </main>
  )
}
