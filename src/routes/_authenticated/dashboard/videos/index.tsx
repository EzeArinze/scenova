import { createFileRoute, Link } from '@tanstack/react-router'
import { cn } from 'cn'
import { Play } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'

export const Route = createFileRoute('/_authenticated/dashboard/videos/')({
  component: RouteComponent,
})

const FRAMES = [
  '-rotate-8 translate-y-3',
  'z-10 scale-110 border-primary/50',
  'rotate-8 translate-y-3',
]

function RouteComponent() {
  const reduceMotion = useReducedMotion()

  return (
    <main className="flex min-h-[75vh] flex-1 items-center justify-center px-4 py-10">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
        className="flex max-w-md flex-col items-center gap-8 text-center"
      >
        <div aria-hidden className="flex items-center -space-x-4">
          {FRAMES.map((frame, index) => (
            <div
              key={frame}
              className={cn(
                'relative grid aspect-9/16 w-24 place-items-center rounded-2xl border border-border bg-muted',
                frame,
              )}
            >
              {index === 1 && (
                <span className="grid size-11 place-items-center rounded-full bg-primary text-primary-foreground">
                  <Play className="size-5 fill-current" />
                </span>
              )}
              {/* Stands in for a caption line */}
              <span className="absolute inset-x-4 bottom-4 h-1.5 rounded-full bg-muted-foreground/30" />
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <h1 className="font-display text-3xl text-balance">
            Videos are coming soon
          </h1>
          <p className="text-pretty text-muted-foreground">
            We're still building video generation. Your finished ads will show
            up here.
          </p>
        </div>

        <Link
          to="/dashboard/projects"
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-[scale] duration-150 active:scale-[0.97]"
        >
          View your projects
        </Link>
      </motion.div>
    </main>
  )
}
