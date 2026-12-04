import { Plus } from 'lucide-react'

export function AddButton({
  onAdd,
  disabled,
}: {
  onAdd?: () => void
  disabled: boolean
}) {
  return (
    <button
      type="button"
      disabled={disabled || !onAdd}
      onClick={onAdd}
      className="flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-[scale] duration-150 active:scale-[0.97] disabled:opacity-50"
    >
      <Plus className="size-4" aria-hidden />
      Add avatar
    </button>
  )
}
