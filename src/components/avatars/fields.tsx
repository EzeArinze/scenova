import { DESCRIPTION_MAX, NAME_MAX } from '#/features/server/avatar'

const input =
  'w-full rounded-xl border border-border bg-background px-3 py-2 text-sm outline-none transition-[box-shadow] focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50'

export const dialogButton =
  'rounded-full px-5 py-2 text-sm font-medium transition-[scale] duration-150 active:scale-[0.97] disabled:opacity-50'

export function NameAndDescription({
  name,
  description,
  onName,
  onDescription,
  disabled,
}: {
  name: string
  description: string
  onName: (value: string) => void
  onDescription: (value: string) => void
  disabled: boolean
}) {
  return (
    <>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Name
        <input
          required
          value={name}
          maxLength={NAME_MAX}
          disabled={disabled}
          autoComplete="off"
          onChange={(event) => onName(event.target.value)}
          className={input}
        />
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        <span>
          Description{' '}
          <span className="font-normal text-muted-foreground">(optional)</span>
        </span>
        <input
          value={description}
          maxLength={DESCRIPTION_MAX}
          disabled={disabled}
          placeholder="e.g. Warm and friendly"
          autoComplete="off"
          onChange={(event) => onDescription(event.target.value)}
          className={input}
        />
      </label>
    </>
  )
}
