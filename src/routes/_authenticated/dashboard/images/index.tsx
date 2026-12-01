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
      <CatchBoundary getResetKey={() => 'images'} errorComponent={ImagesError}>
        <Suspense fallback={<ImageGallerySkeleton />}>
          <ImageGallery />
        </Suspense>
      </CatchBoundary>
    </main>
  )
}
