import { useRetryDrafting } from '#/features/mutations/project/use-retry-drafting'
import { Link } from '@tanstack/react-router'

type Reason = 'unusable_photo' | 'busy' | 'error' | null

// Fixed, friendly wording. The model's own explanation is never shown.
const COPY: Record<
  'unusable_photo' | 'busy' | 'error',
  { title: string; body: string; canRetry: boolean }
> = {
  unusable_photo: {
    title: "We couldn't use this photo",
    body: 'We need a clear photo of the product itself. Try a sharper one, taken in good light, with the product filling most of the frame.',
    canRetry: false,
  },
  busy: {
    title: "We're busy right now",
    body: 'A lot of ads are being drafted at the moment. Give it a minute and try again.',
    canRetry: true,
  },
  error: {
    title: 'Something went wrong drafting this ad',
    body: 'Nothing was charged. Try again, and if it keeps happening, start a new ad.',
    canRetry: true,
  },
}

const BUTTON =
  'inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm font-semibold transition-[scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] disabled:opacity-60'

export function FailedView({
  projectId,
  name,
  reason,
}: {
  projectId: string
  name: string
  reason: Reason
}) {
  const copy = COPY[reason ?? 'error']
  const retry = useRetryDrafting(projectId)

  return (
    <div className="grid min-h-full place-items-center px-4 py-20 text-center">
      <div className="max-w-sm space-y-4">
        <p className="text-sm text-muted-foreground">{name}</p>
        <h1 className="font-serif text-3xl font-medium">{copy.title}</h1>
        <p className="text-muted-foreground">{copy.body}</p>

        {retry.isError && (
          <p role="alert" className="text-sm text-destructive">
            {retry.error instanceof Error
              ? retry.error.message
              : 'Could not try again.'}
          </p>
        )}

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          {copy.canRetry && (
            <button
              type="button"
              disabled={retry.isPending}
              onClick={() => retry.mutate()}
              className={`${BUTTON} bg-primary text-primary-foreground`}
            >
              {retry.isPending ? 'Trying again…' : 'Try again'}
            </button>
          )}
          <Link
            to="/dashboard"
            className={`${BUTTON} border border-border text-foreground`}
          >
            Start a new ad
          </Link>
        </div>
      </div>
    </div>
  )
}
