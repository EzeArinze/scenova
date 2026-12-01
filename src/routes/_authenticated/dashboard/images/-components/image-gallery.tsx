import { imagesQuery } from '#/features/querries.ts/image-query'
import { useSuspenseInfiniteQuery } from '@tanstack/react-query'
import { Images, Loader2Icon } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { useState } from 'react'
import { imageLabel, ImagePreview } from './image-preview'

export const image_gallery_grid =
  'image-gallery-grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6'

export function ImageGallery() {
  const {
    data,
    isFetching,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useSuspenseInfiniteQuery(imagesQuery)
  const reduceMotion = useReducedMotion()
  // The id, not the image, so a refetch hands the preview its new URL.
  const [openId, setOpenId] = useState<string | null>(null)

  const images = data.pages.flatMap((page) => page.items)
  const openIndex = images.findIndex((image) => image.id === openId)

  if (images.length === 0 && !hasNextPage) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 py-16 text-center">
        <Images className="size-8 text-muted-foreground" aria-hidden />
        <h1 className="font-display text-xl">No images yet</h1>
        <p className="text-sm text-muted-foreground">
          Product photos you add to a project show up here.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 py-6">
      <h1 className="font-display text-2xl">Images</h1>

      <motion.ul
        className={image_gallery_grid}
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
      >
        {images.map((image) => (
          <li key={image.id}>
            <button
              type="button"
              aria-label={`Preview ${imageLabel(image)}`}
              onClick={() => setOpenId(image.id)}
              className="group block aspect-square w-full overflow-hidden rounded-2xl bg-muted outline-none transition-[scale] duration-150 focus-visible:ring-2 focus-visible:ring-primary active:scale-[0.97]"
            >
              <img
                src={image.url}
                alt=""
                loading="lazy"
                decoding="async"
                className="size-full object-cover transition-[scale] duration-200 motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-105"
              />
            </button>
          </li>
        ))}
      </motion.ul>

      {isFetchNextPageError && (
        <p role="alert" className="text-center text-sm text-destructive">
          Couldn't load more images.
        </p>
      )}
      {hasNextPage && (
        <button
          type="button"
          disabled={isFetching}
          onClick={() => fetchNextPage()}
          className="flex items-center gap-2 self-center rounded-full bg-muted px-5 py-2 text-sm font-medium transition-[scale] duration-150 active:scale-[0.97] disabled:opacity-50"
        >
          {isFetchingNextPage && (
            <Loader2Icon className="size-4 animate-spin" aria-hidden />
          )}
          Load more
        </button>
      )}

      {openIndex >= 0 && (
        <ImagePreview
          image={images[openIndex]}
          onClose={() => setOpenId(null)}
          onPrevious={
            openIndex > 0
              ? () => setOpenId(images[openIndex - 1].id)
              : undefined
          }
          onNext={
            openIndex < images.length - 1
              ? () => setOpenId(images[openIndex + 1].id)
              : undefined
          }
        />
      )}
    </div>
  )
}
