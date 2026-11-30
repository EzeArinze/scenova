import { useSuspenseInfiniteQuery } from '@tanstack/react-query'
import { motion, useReducedMotion } from 'motion/react'
import { ProjectEmpty } from './empty-projects'
import { ProjectCard } from './project-card'
import { projectsListQuery } from '#/features/querries.ts/get-projects-query'
import { ArrowDown, Loader2Icon } from 'lucide-react'

export const liststyle = 'divide-y divide-border  border-border rounded-2xl'
const pill =
  'self-center rounded-full bg-muted px-5 py-2 text-sm font-medium transition-[scale] duration-150 active:scale-[0.97] disabled:opacity-50'

export function ProjectList() {
  const {
    data,
    isFetching,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useSuspenseInfiniteQuery(projectsListQuery)

  const reduceMotion = useReducedMotion()

  const projects = data.pages.flatMap((page) => page.items)

  if (projects.length === 0 && !hasNextPage) return <ProjectEmpty />

  return (
    <div className="flex flex-col gap-6 py-6">
      <h1 className="font-display text-2xl">Projects</h1>
      <ul className={liststyle}>
        {projects.map((project, index) => (
          <motion.li
            key={project.id}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.25,
              ease: [0.23, 1, 0.32, 1],
              delay: Math.min(index % 12, 6) * 0.04,
            }}
          >
            <ProjectCard project={project} />
          </motion.li>
        ))}
      </ul>

      {isFetchNextPageError && (
        <p role="alert" className="text-center text-sm text-destructive">
          Couldn't load more projects.
        </p>
      )}
      {hasNextPage && (
        <button
          type="button"
          aria-label={
            isFetchingNextPage ? 'Loading more projects' : 'Load more projects'
          }
          className={pill}
          disabled={isFetching}
          onClick={() => fetchNextPage()}
        >
          {isFetchingNextPage ? (
            <Loader2Icon className="size-4 animate-spin" aria-hidden />
          ) : (
            <ArrowDown className="size-4" aria-hidden />
          )}
        </button>
      )}
    </div>
  )
}
