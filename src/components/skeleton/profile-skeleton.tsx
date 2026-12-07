import { AccountSection } from '#/routes/_authenticated/dashboard/account/-components/account-section'

export function ProfileSkeleton() {
  const bar = 'animate-pulse rounded-full bg-muted motion-reduce:animate-none'

  return (
    <AccountSection title="Profile" description="How you appear in Scenova.">
      <div
        role="status"
        aria-label="Loading profile"
        className="flex flex-col gap-6"
      >
        <div className="flex items-center gap-4">
          <div className={`${bar} size-14`} />
          <div className="flex flex-col gap-2">
            <div className={`${bar} h-4 w-32`} />
            <div className={`${bar} h-3.5 w-44`} />
          </div>
        </div>
        <div className="h-9 animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />
        <div className="h-9 animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />
      </div>
    </AccountSection>
  )
}
