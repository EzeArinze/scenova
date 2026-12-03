import {
  presentersQuery,
  projectPhotosQuery,
  projectQuery,
} from '#/features/querries.ts/project-querries'
import { createFileRoute } from '@tanstack/react-router'
import { ProjectError } from '../../-components/project-error'
import ProjectView from '../-components/project-view'
import { Suspense } from 'react'
import { noop } from '@tanstack/react-query'
import ProjectDetailsSkeleton from '#/components/skeleton/project-details-skeleton'

export const Route = createFileRoute(
  '/_authenticated/dashboard/projects/$project_id/',
)({
  loader: ({ params, context }) => {
    void context.queryClient.query(projectQuery(params.project_id)).catch(noop)

    void context.queryClient
      .query(projectPhotosQuery(params.project_id))
      .catch(noop)
    void context.queryClient.prefetchQuery(presentersQuery()).catch(noop)
  },
  component: RouteComponent,
  errorComponent: ProjectError,
})

function RouteComponent() {
  const { project_id } = Route.useParams()

  return (
    <Suspense fallback={<ProjectDetailsSkeleton />}>
      <ProjectView project_id={project_id} />
    </Suspense>
  )
}
