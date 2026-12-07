import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AccountSection } from './account-section'
import { useRequestAccountDeletion } from '#/features/mutations/account/use-request-account-deletion'

const CONFIRM_WORD = 'DELETE'

export function DeleteAccountSection() {
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState('')

  const request = useRequestAccountDeletion()

  const confirmed = typed.trim() === CONFIRM_WORD

  const reset = () => {
    setOpen(false)
    setTyped('')
    request.reset()
  }

  return (
    <AccountSection
      title="Delete account"
      description="Permanently remove your account and everything in it."
    >
      {request.isSuccess ? (
        <div role="status" className="flex flex-col items-start gap-3">
          <p className="font-medium">Check your email</p>
          <p className="text-sm text-muted-foreground">
            We sent a confirmation link. Your account is deleted only when you
            open it. The link works once and expires soon.
          </p>
          <Button variant="outline" onClick={reset}>
            Cancel deletion
          </Button>
        </div>
      ) : !open ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-sm text-muted-foreground">
            This deletes your projects, images, videos and avatars. It can't be
            undone, and credits can't be recovered.
          </p>
          <Button variant="destructive" onClick={() => setOpen(true)}>
            Delete account
          </Button>
        </div>
      ) : (
        <form
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault()
            if (confirmed && !request.isPending) request.mutate()
          }}
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="delete-confirm">
              Type {CONFIRM_WORD} to continue
            </Label>
            <Input
              id="delete-confirm"
              value={typed}
              autoComplete="off"
              autoFocus
              disabled={request.isPending}
              onChange={(event) => setTyped(event.target.value)}
            />
            <p className="text-sm text-muted-foreground">
              We'll email you a link to confirm. Nothing is deleted until you
              open it.
            </p>
          </div>

          {request.error && (
            <p role="alert" className="text-sm text-destructive">
              {request.error.message}
            </p>
          )}

          <div className="flex gap-3">
            <Button
              type="submit"
              variant="destructive"
              disabled={!confirmed || request.isPending}
            >
              {request.isPending ? 'Sending' : 'Email me the link'}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={request.isPending}
              onClick={reset}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
    </AccountSection>
  )
}
