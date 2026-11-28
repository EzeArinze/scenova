import { useSuspenseInfiniteQuery } from '@tanstack/react-query'
import { motion, useReducedMotion } from 'motion/react'
import { ProjectEmpty } from './empty-projects'
import { ProjectCard } from './project-card'
import { projectsListQuery } from '#/features/querries.ts/get-projects-query'
import { ArrowDown, Loader2Icon } from 'lucide-react'

export const liststyle = 'divide-y divide-border border-y border-border'
const pill =
  'self-center rounded-full bg-muted px-5 py-2 text-sm font-medium transition-[scale] duration-150 active:scale-[0.97] disabled:opacity-50'

export function ProjectList() {
  const {
    data,
    isFetching,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useSuspenseInfiniteQuery(projectsListQuery)

  const reduceMotion = useReducedMotion()

  // Only when nothing has loaded. A failed refresh keeps the cards on screen.
  if (!data) {
    return (
      <div
        role="alert"
        className="flex flex-1 flex-col items-center justify-center gap-4 py-16 text-center"
      >
        <p className="text-muted-foreground">Your projects didn't load.</p>
        <button
          type="button"
          className={pill}
          disabled={isFetching}
          onClick={() => refetch()}
        >
          Try again
        </button>
      </div>
    )
  }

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
          className={pill}
          disabled={isFetching}
          onClick={() => fetchNextPage()}
        >
          {isFetchingNextPage ? <Loader2Icon /> : <ArrowDown />}
        </button>
      )}
    </div>
  )
}
