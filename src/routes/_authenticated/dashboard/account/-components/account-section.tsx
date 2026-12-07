import { useId, type ReactNode } from 'react'

export function AccountSection({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  const id = useId()

  return (
    <section
      aria-labelledby={id}
      className="grid gap-6 border-t border-border pt-8 md:grid-cols-[14rem_minmax(0,1fr)]"
    >
      <div className="flex flex-col gap-1">
        <h2 id={id} className="text-base font-semibold">
          {title}
        </h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="min-w-0 max-w-md">{children}</div>
    </section>
  )
}
