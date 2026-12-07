import { useState } from 'react'
import { cn } from 'cn'
import { useUpdatePresenter } from '#/features/mutations/presenter/use-update-presenter'
import type { Presenter } from '#/types/project-types'
import { dialogButton, NameAndDescription } from './fields'
import { Modal } from './modal'
import { Button } from '../ui/button'

export function EditAvatarDialog({
  avatar,
  onClose,
}: {
  avatar: Presenter
  onClose: () => void
}) {
  const [name, setName] = useState(avatar.name)
  const [description, setDescription] = useState(avatar.vibe)

  const update = useUpdatePresenter(avatar.id)

  const busy = update.isPending
  const changed =
    name.trim() !== avatar.name || description.trim() !== avatar.vibe

  return (
    <Modal label={`Edit ${avatar.name}`} onClose={onClose} busy={busy}>
      <form
        className="flex flex-col gap-4 p-5"
        onSubmit={(event) => {
          event.preventDefault()
          update.mutate({ name, description }, { onSuccess: onClose })
        }}
      >
        <div>
          <h2 className="font-display text-xl">Edit avatar</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            To use a different photo, add a new avatar.
          </p>
        </div>

        <NameAndDescription
          name={name}
          description={description}
          onName={setName}
          onDescription={setDescription}
          disabled={busy}
        />

        {update.error && (
          <p role="alert" className="text-sm text-destructive">
            {update.error.message || "Couldn't save your changes. Try again."}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={onClose}
            className={cn(dialogButton, 'bg-muted')}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={busy || !changed || name.trim().length === 0}
            className={cn(dialogButton, 'bg-primary text-primary-foreground')}
          >
            {busy ? 'Saving' : 'Save'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
