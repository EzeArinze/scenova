import { ProjectGrid } from '#/routes/_authenticated/dashboard/projects/-components/project-grid'

const bar = 'animate-pulse rounded-full bg-muted motion-reduce:animate-none'
const block = 'animate-pulse bg-muted motion-reduce:animate-none'

export default function ProjectDetailsSkeleton() {
  return (
    <div role="status" aria-label="Loading project">
      <div className="flex flex-wrap items-center justify-between gap-4 pt-5 pb-7">
        <div className="flex items-center gap-2.5">
          <div className={`${bar} h-4 w-16`} />
          <div className={`${bar} h-4 w-40`} />
          <div className={`${bar} h-5 w-16`} />
        </div>
        <div className="hidden items-center gap-2.5 sm:flex">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="flex items-center gap-2.5">
              {i > 0 && <span className="h-px w-5 bg-border" />}
              <div className={`${block} size-5.5 rounded-full`} />
              <div className={`${bar} h-3.5 w-14`} />
            </div>
          ))}
        </div>
      </div>

      <ProjectGrid
        main={
          <>
            <div>
              <div className={`${bar} h-10 w-3/4 max-w-md`} />
              <div className={`${bar} mt-3 h-4 w-full max-w-xl`} />
              <div className={`${bar} mt-2 h-4 w-2/3 max-w-sm`} />
            </div>

            <section>
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className={`${bar} h-5 w-40`} />
                <div className={`${bar} h-11 w-32`} />
              </div>
              <div className="flex flex-col gap-4">
                {Array.from({ length: 3 }, (_, i) => (
                  <div
                    key={i}
                    className="flex flex-col gap-4 rounded-3xl border border-border p-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className={`${bar} h-5 w-32`} />
                      <div className={`${bar} h-8 w-28`} />
                    </div>
                    <div className={`${bar} h-4 w-full`} />
                    <div className={`${bar} h-4 w-5/6`} />
                    <div className={`${block} h-16 rounded-2xl`} />
                  </div>
                ))}
              </div>
            </section>
          </>
        }
        aside={
          <>
            <div className={`${block} h-44 rounded-3xl`} />
            <div className={`${block} h-36 rounded-3xl`} />
            <div className={`${block} h-40 rounded-3xl`} />
          </>
        }
      />
    </div>
  )
}
