import { useQuery } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { useSession } from '#/lib/auth-client'
import { AccountSection } from './account-section'
import { sessionsQuery } from '#/features/querries.ts/session-query'
import {
  useRevokeOtherSessions,
  useRevokeSession,
} from '#/features/mutations/account/use-revoke-session'
import { describeDevice } from '#/features/account/describe-device'

const when = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
})

export function DevicesSection() {
  const { data: current } = useSession()
  const sessions = useQuery(sessionsQuery())
  const revoke = useRevokeSession()
  const revokeOthers = useRevokeOtherSessions()

  const currentToken = current?.session.token
  const list = sessions.data ?? []
  const others = list.filter((s) => s.token !== currentToken)

  return (
    <AccountSection
      title="Devices"
      description="Where you're signed in. Sign out any you don't recognise."
    >
      {sessions.isPending ? (
        <div
          role="status"
          aria-label="Loading devices"
          className="flex flex-col gap-3"
        >
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-14 animate-pulse rounded-2xl bg-muted motion-reduce:animate-none"
            />
          ))}
        </div>
      ) : sessions.isError ? (
        <div className="flex flex-col items-start gap-3">
          <p role="alert" className="text-sm text-destructive">
            {sessions.error.message}
          </p>
          <Button variant="outline" onClick={() => sessions.refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <ul className="flex flex-col divide-y divide-border">
            {list.map((s) => {
              const isCurrent = s.token === currentToken
              const pending = revoke.isPending && revoke.variables === s.token
              return (
                <li
                  key={s.id}
                  className="flex items-center justify-between gap-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {describeDevice(s.userAgent)}
                      {isCurrent && (
                        <span className="ml-2 text-sm font-normal text-muted-foreground">
                          This device
                        </span>
                      )}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">
                      {s.ipAddress ? `${s.ipAddress} · ` : ''}
                      Last active {when.format(new Date(s.updatedAt))}
                    </p>
                  </div>
                  {!isCurrent && (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={pending || revokeOthers.isPending}
                      onClick={() => revoke.mutate(s.token)}
                    >
                      {pending ? 'Signing out' : 'Sign out'}
                    </Button>
                  )}
                </li>
              )
            })}
          </ul>

          {others.length > 0 && (
            <div>
              <Button
                variant="outline"
                disabled={revokeOthers.isPending || revoke.isPending}
                onClick={() => revokeOthers.mutate()}
              >
                {revokeOthers.isPending
                  ? 'Signing out'
                  : 'Sign out of all other devices'}
              </Button>
            </div>
          )}

          <p className="text-sm text-muted-foreground">
            A device you sign out can stay signed in for up to 5 minutes.
          </p>
        </div>
      )}
    </AccountSection>
  )
}
