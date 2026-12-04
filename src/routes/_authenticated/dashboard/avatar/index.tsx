import { CatchBoundary, createFileRoute } from '@tanstack/react-router'
import { Suspense } from 'react'
import { presentersQuery } from '#/features/querries.ts/project-querries'
import { AvatarLibrary } from './-components/avatar-library'
import { AvatarLibrarySkeleton } from '#/components/skeleton/avatar-library-skeleton'
import { AvatarsError } from './-components/avatar-errors'

export const Route = createFileRoute('/_authenticated/dashboard/avatar/')({
  loader: ({ context }) => {
    void context.queryClient.query(presentersQuery()).catch(() => {})
  },
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <main className="flex flex-1 flex-col px-4 md:px-6">
      <CatchBoundary
        getResetKey={() => 'avatars'}
        errorComponent={AvatarsError}
      >
        <Suspense fallback={<AvatarLibrarySkeleton />}>
          <AvatarLibrary />
        </Suspense>
      </CatchBoundary>
    </main>
  )
}
