import { Images } from 'lucide-react'

export default function NoImages() {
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
