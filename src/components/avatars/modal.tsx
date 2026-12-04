import { useEffect, useRef, type ReactNode } from 'react'

export function Modal({
  label,
  onClose,
  busy = false,
  children,
}: {
  label: string
  onClose: () => void
  busy?: boolean
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      onCancel={(event) => {
        if (busy) event.preventDefault()
      }}
      onClick={(event) => {
        if (!busy && event.target === event.currentTarget) ref.current?.close()
      }}
      className="m-auto w-[min(28rem,calc(100vw-2rem))] rounded-3xl border border-border bg-background p-0 text-foreground backdrop:bg-black/80"
    >
      {children}
    </dialog>
  )
}
