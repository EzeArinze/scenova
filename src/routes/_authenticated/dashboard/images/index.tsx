import { CatchBoundary, createFileRoute } from '@tanstack/react-router'
import { Suspense } from 'react'
import { ImageGallery } from './-components/image-gallery'
import { imagesQuery } from '#/features/querries.ts/image-query'
import { ImageGallerySkeleton } from '#/components/skeleton/image-gallery-skeleton'
import { ImagesError } from './-components/image-error'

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
      <div className="flex flex-col gap-6 py-6">
        <h1 className="font-display text-2xl">Images</h1>
      </div>
      <CatchBoundary getResetKey={() => 'images'} errorComponent={ImagesError}>
        <Suspense fallback={<ImageGallerySkeleton />}>
          <ImageGallery />
        </Suspense>
      </CatchBoundary>
    </main>
  )
}
