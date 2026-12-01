import { useSuspenseQuery } from '@tanstack/react-query'
import { motion, useReducedMotion } from 'motion/react'
import { TrashRow } from './trash-row'
import { trashQuery } from '#/features/querries.ts/trash-queries'
import { TRASH_DAYS } from '#/features/server/trash/constant'
import NoTrashed from './no-trashed'

export const TrashlistDivide = 'divide-y divide-border border-y border-border'

export function TrashList() {
  const { data: projects } = useSuspenseQuery(trashQuery)
  const reduceMotion = useReducedMotion()

  if (projects.length === 0) {
    return <NoTrashed />
  }

  return (
    <div className="flex flex-col gap-6 py-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-display text-2xl">Trash</h1>
        <p className="text-sm text-muted-foreground">
          Projects are deleted forever after {TRASH_DAYS} days.
        </p>
      </header>
      <ul className={TrashlistDivide}>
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
