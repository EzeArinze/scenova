import { createFileRoute, Link } from '@tanstack/react-router'
import { useState } from 'react'
import { MediaSearch } from '../-components/home/media-search'

export const Route = createFileRoute('/_authenticated/dashboard/all-media/')({
  component: RouteComponent,
})

function RouteComponent() {
  const [query, setQuery] = useState('')

  return (
    <section className="px-4 pt-4 md:px-6 min-h-[75vh]">
      <header className="px-1 md:px-2">
        <MediaSearch value={query} onChange={setQuery} />
      </header>

      <main className="flex flex-col space-y-10 items-center justify-center py-10 md:py-20">
        <div className="flex flex-col gap-3 text-center">
          <h1 className="font-display text-3xl text-balance">
            All media are coming soon
          </h1>
          <p className="text-pretty text-muted-foreground">
            We're still building video generation. Both finished ads and images
            will show up here.
          </p>
        </div>
        <Link
          to="/dashboard/projects"
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-[scale] duration-150 active:scale-[0.97]"
        >
          View your projects
        </Link>
      </main>
    </section>
  )
}
