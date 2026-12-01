import { image_gallery_grid } from '#/routes/_authenticated/dashboard/images/-components/image-gallery'

export function ImageGallerySkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading images"
      className={`${image_gallery_grid} py-6`}
    >
      {Array.from({ length: 12 }, (_, i) => (
        <div
          key={i}
          className="aspect-square animate-pulse rounded-2xl bg-muted motion-reduce:animate-none"
        />
      ))}
    </div>
  )
}
