import { Button } from '#/components/ui/button'

export function AddButton({
  onAdd,
  disabled,
}: {
  onAdd?: () => void
  disabled: boolean
}) {
  return (
    <Button
      type="button"
      disabled={disabled || !onAdd}
      onClick={onAdd}
      className="px-5 py-2.5 text-sm font-medium transition-[scale] duration-150 active:scale-[0.97] disabled:opacity-50"
    >
      Add avatar
    </Button>
  )
}
