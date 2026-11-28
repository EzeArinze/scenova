import { useQueryErrorResetBoundary } from '@tanstack/react-query'
import { type ErrorComponentProps } from '@tanstack/react-router'

export function ProjectListError({ reset }: ErrorComponentProps) {
  const queryErrors = useQueryErrorResetBoundary()

  return (
    <div
      role="alert"
      className="flex flex-1 flex-col items-center justify-center gap-4 py-16"
    >
      <p className="text-muted-foreground">Your projects didn't load.</p>
      <button
        type="button"
        className="rounded-full bg-muted px-5 py-2 text-sm font-medium transition-[scale] duration-150 active:scale-[0.97]"
        onClick={() => {
          queryErrors.reset() // let the query fetch again
          reset() // clear the boundary
        }}
      >
        Try again
      </button>
    </div>
  )
}
