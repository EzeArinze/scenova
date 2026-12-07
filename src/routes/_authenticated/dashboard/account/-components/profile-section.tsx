import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AccountSection } from './account-section'
import { useUpdateProfile } from '#/features/mutations/account/use-update-user'
// import { ProfileSkeleton } from '#/components/skeleton/profile-skeleton'
import { useRouteContext } from '@tanstack/react-router'
import { userObjectConstructor } from '#/helpers/user-object-constructor'

const NAME_MAX = 60

export function ProfileSection() {
  const { auth: user } = useRouteContext({
    from: '/_authenticated/dashboard/account/',
  })

  const auth = userObjectConstructor({ user })

  return (
    <ProfileForm
      key={auth.user.id}
      savedName={auth.user.name}
      email={auth.email}
      avatarUrl={auth.avatarUrl}
      initialsFor={auth.initials}
    />
  )
}

function ProfileForm({
  savedName,
  email,
  avatarUrl,
  initialsFor,
}: {
  savedName: string
  email: string
  avatarUrl: string
  initialsFor: string
}) {
  const [name, setName] = useState(savedName)

  const update = useUpdateProfile()

  const trimmed = name.trim()
  const canSave =
    trimmed.length > 0 && trimmed !== savedName && !update.isPending

  return (
    <AccountSection title="Profile" description="How you appear in Scenova.">
      <form
        className="flex flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault()
          if (canSave) update.mutate(trimmed)
        }}
      >
        <div className="flex items-center gap-4">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt="Avatar"
              className="grid size-14 shrink-0 place-items-center rounded-full bg-muted text-lg font-medium"
            />
          ) : (
            <span
              aria-hidden
              className="grid size-14 shrink-0 place-items-center rounded-full bg-muted text-lg font-medium"
            >
              {initialsFor}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate font-medium">{savedName || email}</p>
            <p className="truncate text-sm text-muted-foreground">{email}</p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="account-name">Name</Label>
          <Input
            id="account-name"
            value={name}
            maxLength={NAME_MAX}
            required
            autoComplete="name"
            disabled={update.isPending}
            onChange={(event) => setName(event.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="account-email">Email</Label>
          <Input
            id="account-email"
            value={email}
            readOnly
            disabled
            aria-describedby="account-email-note"
          />
          <p id="account-email-note" className="text-sm text-muted-foreground">
            You sign in with this email. Changing it isn't available yet.
          </p>
        </div>

        {update.error && (
          <p role="alert" className="text-sm text-destructive">
            {update.error.message}
          </p>
        )}

        <div>
          <Button type="submit" disabled={!canSave}>
            {update.isPending ? 'Saving' : 'Save changes'}
          </Button>
        </div>
      </form>
    </AccountSection>
  )
}
