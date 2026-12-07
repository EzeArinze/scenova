import { ImagePlus } from 'lucide-react'
import { useEffect, useState, type ChangeEvent } from 'react'
import { cn } from 'cn'
import { dialogButton, NameAndDescription } from './fields'
import { Modal } from './modal'
import { MIN_AVATAR_SIDE } from '#/features/server/avatar'
import { checkPhoto } from '#/helpers/check-photo'
import { useCreatePresenter } from '#/features/mutations/presenter/use-create-avatar'
import { useRouteContext } from '@tanstack/react-router'
import { Button } from '../ui/button'

export function AddAvatarDialog({
  onClose,
  onCreated,
}: {
  onClose: () => void
  onCreated?: (id: string) => void
}) {
  const {
    auth: { id },
  } = useRouteContext({ from: '/_authenticated/dashboard/avatar/' })

  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [photoError, setPhotoError] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [consent, setConsent] = useState(false)
  const [progress, setProgress] = useState(0)

  const create = useCreatePresenter({ userId: id })
  const busy = create.isPending

  useEffect(() => {
    if (!file) return
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  async function onPick(event: ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0]
    event.target.value = '' // lets the same file be picked again
    if (!picked) return
    const problem = await checkPhoto(picked)
    setPhotoError(problem)
    if (!problem) {
      setFile(picked)
      create.reset()
    }
  }

  const ready = Boolean(file) && name.trim().length > 0 && consent && !busy

  return (
    <Modal label="Add an avatar" onClose={onClose} busy={busy}>
      <form
        className="flex flex-col gap-4 p-5"
        onSubmit={(event) => {
          event.preventDefault()
          if (!file || !ready) return
          setProgress(0)
          create.mutate(
            { file, name, description, onProgress: setProgress },
            {
              onSuccess: (created) => {
                onCreated?.(created.id)
                onClose()
              },
            },
          )
        }}
      >
        <div>
          <h2 className="font-display text-xl">Add an avatar</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            A clear, front-facing photo of one person. At least{' '}
            {MIN_AVATAR_SIDE} px, up to 5 MB.
          </p>
        </div>

        <label
          className={cn(
            'relative grid aspect-square w-40 cursor-pointer place-items-center self-center overflow-hidden rounded-2xl border border-dashed border-border bg-muted text-muted-foreground transition-[scale] duration-150 active:scale-[0.97] focus-within:ring-2 focus-within:ring-primary',
            busy && 'pointer-events-none opacity-60',
          )}
        >
          {preview ? (
            <img
              src={preview}
              alt="Selected photo"
              className="size-full object-cover"
            />
          ) : (
            <span className="flex flex-col items-center gap-2 text-sm">
              <ImagePlus className="size-6" aria-hidden />
              Choose a photo
            </span>
          )}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={busy}
            onChange={onPick}
            className="sr-only"
            aria-label="Choose a photo"
          />
        </label>
        {photoError && (
          <p role="alert" className="text-center text-sm text-destructive">
            {photoError}
          </p>
        )}

        <NameAndDescription
          name={name}
          description={description}
          onName={setName}
          onDescription={setDescription}
          disabled={busy}
        />

        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            checked={consent}
            disabled={busy}
            onChange={(event) => setConsent(event.target.checked)}
            className="mt-0.5 size-4 shrink-0 accent-primary"
          />
          <span>I have the right to use this person's likeness in ads.</span>
        </label>

        {busy && (
          <div role="status" className="flex flex-col gap-1.5">
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-sm text-muted-foreground">
              {progress < 100 ? `Uploading ${Math.round(progress)}%` : 'Saving'}
            </p>
          </div>
        )}
        {create.error && (
          <p role="alert" className="text-sm text-destructive">
            {create.error.message || "Couldn't add this avatar. Try again."}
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
            disabled={!ready}
            className={cn(dialogButton, 'bg-primary text-primary-foreground')}
          >
            Add avatar
          </Button>
        </div>
      </form>
    </Modal>
  )
}
