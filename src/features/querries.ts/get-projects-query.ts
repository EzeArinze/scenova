import { infiniteQueryOptions } from '@tanstack/react-query'
import { getProjects } from '#/features/server/projects/get-projects'

const PAGE_SIZE = 12

type ProjectsPage = Awaited<ReturnType<typeof getProjects>>
export type ProjectListItem = ProjectsPage['items'][number]

export const projectsListKey = ['project-list'] as const

export const projectsListQuery = infiniteQueryOptions({
  queryKey: projectsListKey,
  refetchOnMount: 'always',
  queryFn: ({ pageParam }) =>
    getProjects({ data: { limit: PAGE_SIZE, cursor: pageParam } }),
  initialPageParam: undefined as
    NonNullable<ProjectsPage['nextCursor']> | undefined,
  getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  staleTime: 5 * 60 * 1000,
})

// import { queryOptions } from '@tanstack/react-query'
// import { getProjects } from '#/features/server/projects/get-projects'

// const PAGE_SIZE = 12

// type ProjectsPage = Awaited<ReturnType<typeof getProjects>>
// export type ProjectListItem = ProjectsPage['items'][number]

// export const projectsListKey = ['project-list'] as const

// /** One page of projects. No cursor means the first page. */
// export const projectsListQuery = (cursor?: string) =>
//   queryOptions({
//     queryKey: [...projectsListKey, cursor ?? null],
//     queryFn: () => getProjects({ data: { limit: PAGE_SIZE, cursor } }),
//     // New projects and status changes show each time the page opens.
//     refetchOnMount: 'always',
//   })
