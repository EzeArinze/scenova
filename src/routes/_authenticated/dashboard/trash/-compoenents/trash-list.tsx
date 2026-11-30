import { useSuspenseQuery } from '@tanstack/react-query'
import { Trash2 } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { TrashRow } from './trash-row'
import { trashQuery } from '#/features/querries.ts/trash-queries'
import { TRASH_DAYS } from '#/features/server/trash/constant'

const list = 'divide-y divide-border border-y border-border'

export function TrashList() {
  const { data: projects } = useSuspenseQuery(trashQuery)
  const reduceMotion = useReducedMotion()

  if (projects.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 py-16 text-center">
        <Trash2 className="size-8 text-muted-foreground" aria-hidden />
        <h1 className="font-display text-xl">Trash is empty</h1>
        <p className="text-sm text-muted-foreground">
          Projects you move here stay for {TRASH_DAYS} days.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 py-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-display text-2xl">Trash</h1>
        <p className="text-sm text-muted-foreground">
          Projects are deleted forever after {TRASH_DAYS} days.
        </p>
      </header>
      <ul className={list}>
        {projects.map((project, index) => (
          <motion.li
            key={project.id}
            className="py-1"
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.25,
              ease: [0.23, 1, 0.32, 1],
              delay: Math.min(index, 6) * 0.04,
            }}
          >
            <TrashRow project={project} />
          </motion.li>
        ))}
      </ul>
    </div>
  )
}

export function TrashListSkeleton() {
  return (
    <div role="status" aria-label="Loading Trash" className={`${list} my-6`}>
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="flex min-h-22 items-center gap-4 px-3">
          <div className="size-11 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
          <div className="h-4 w-1/2 max-w-64 animate-pulse rounded-full bg-muted motion-reduce:animate-none" />
        </div>
      ))}
    </div>
  )
}
