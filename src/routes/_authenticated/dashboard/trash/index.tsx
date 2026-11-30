import { useQueryErrorResetBoundary } from '@tanstack/react-query'
import {
  CatchBoundary,
  createFileRoute,
  type ErrorComponentProps,
} from '@tanstack/react-router'
import { Suspense } from 'react'
import { trashQuery } from '#/features/querries.ts/trash-queries'
import { TrashList, TrashListSkeleton } from './-compoenents/trash-list'

export const Route = createFileRoute('/_authenticated/dashboard/trash/')({
  loader: ({ context }) => {
    void context.queryClient
      .query({ ...trashQuery, staleTime: 'static' })
      .catch(() => {})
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

function TrashError({ reset }: ErrorComponentProps) {
  const queryErrors = useQueryErrorResetBoundary()

  return (
    <div
      role="alert"
      className="flex flex-1 flex-col items-center justify-center gap-4 py-16"
    >
      <p className="text-muted-foreground">Your Trash didn't load.</p>
      <button
        type="button"
        className="rounded-full bg-muted px-5 py-2 text-sm font-medium transition-[scale] duration-150 active:scale-[0.97]"
        onClick={() => {
          queryErrors.reset()
          reset()
        }}
      >
        Try again
      </button>
    </div>
  )
}
