import { useQueryErrorResetBoundary } from '@tanstack/react-query'
import {
  CatchBoundary,
  createFileRoute,
  type ErrorComponentProps,
} from '@tanstack/react-router'
import { Suspense } from 'react'
import { ImageGallery } from './-components/image-gallery'
import { imagesQuery } from '#/features/querries.ts/image-query'
import { ImageGallerySkeleton } from '#/components/skeleton/image-gallery-skeleton'

export const Route = createFileRoute('/_authenticated/dashboard/images/')({
  loader: ({ context }) => {
    void context.queryClient
      .infiniteQuery({ ...imagesQuery, staleTime: 'static' })
      .catch(() => {})
  },
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <main className="flex flex-1 flex-col px-4 md:px-6">
      <CatchBoundary getResetKey={() => 'images'} errorComponent={ImagesError}>
        <Suspense fallback={<ImageGallerySkeleton />}>
          <ImageGallery />
        </Suspense>
      </CatchBoundary>
    </main>
  )
}

function ImagesError({ reset }: ErrorComponentProps) {
  const queryErrors = useQueryErrorResetBoundary()

  return (
    <div
      role="alert"
      className="flex flex-1 flex-col items-center justify-center gap-4 py-16"
    >
      <p className="text-muted-foreground">Your images didn't load.</p>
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
