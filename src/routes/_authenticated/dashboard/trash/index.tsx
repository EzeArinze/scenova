import { CatchBoundary, createFileRoute } from '@tanstack/react-router'
import { Suspense } from 'react'
import { trashQuery } from '#/features/querries.ts/trash-queries'
import { TrashList } from './-compoenents/trash-list'
import { TrashError } from './-compoenents/trash-error'
import { noop } from '@tanstack/react-query'
import { TrashListSkeleton } from '#/components/skeleton/trash-skeleton'

export const Route = createFileRoute('/_authenticated/dashboard/trash/')({
  loader: ({ context }) => {
    void context.queryClient
      .query({ ...trashQuery, staleTime: 'static' })
      .catch(noop)
  },
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <main className="flex flex-1 flex-col px-4 md:px-6">
      <CatchBoundary getResetKey={() => 'trash'} errorComponent={TrashError}>
        <Suspense fallback={<TrashListSkeleton />}>
          <TrashList />
        </Suspense>
      </CatchBoundary>
    </main>
  )
}
