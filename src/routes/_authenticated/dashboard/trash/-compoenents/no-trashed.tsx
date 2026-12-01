import { TRASH_DAYS } from '#/features/server/trash/constant'
import { Trash2 } from 'lucide-react'

export default function NoTrashed() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 py-16 text-center">
      <Trash2 className="size-8 text-muted-foreground" aria-hidden />
      <h1 className="font-display text-xl">Trash is empty</h1>
      <p className="text-sm text-muted-foreground">
        Projects you move here stay for {TRASH_DAYS} days.
      </p>
    </div>
  )
}
