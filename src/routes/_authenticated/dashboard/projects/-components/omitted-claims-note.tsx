import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Info, X } from 'lucide-react'
import { cn } from 'cn'

/** Trims, drops quotes the model may have added, and removes repeats. */
export function cleanClaims(claims: readonly string[] | undefined): string[] {
  const seen = new Map<string, string>()
  for (const raw of claims ?? []) {
    const claim = raw
      .trim()
      .replace(/^["'“‘]+|["'”’.,;]+$/g, '')
      .trim()
    const key = claim.toLowerCase()
    if (claim && !seen.has(key)) seen.set(key, claim)
  }
  return [...seen.values()]
}

export function claimsSentence(claims: readonly string[]): string {
  const quoted = claims.map((claim) => `“${claim}”`)
  const last = quoted.pop()
  const list = quoted.length ? `${quoted.join(', ')} and ${last}` : last
  const pronoun = claims.length === 1 ? 'it' : 'them'
  return `We left out ${list} because we can’t back ${pronoun} up.`
}

const storageKey = (projectId: string) =>
  `scenova:claims-dismissed:${projectId}`

type OmittedClaimsNoteProps = {
  projectId: string
  claims: readonly string[] | undefined
  className?: string
}

export function OmittedClaimsNote({
  projectId,
  claims,
  className,
}: OmittedClaimsNoteProps) {
  const cleaned = cleanClaims(claims)
  const signature = JSON.stringify(cleaned)
  const reduceMotion = useReducedMotion()

  const [visibleFor, setVisibleFor] = useState<string | null>(null)
  const id = `${projectId}:${signature}`

  useEffect(() => {
    let dismissed: string | null = null
    try {
      dismissed = window.localStorage.getItem(storageKey(projectId))
    } catch {
      // Storage can be blocked; show the note.
    }
    setVisibleFor(dismissed === signature ? null : id)
  }, [projectId, signature, id])

  function dismiss() {
    setVisibleFor(null)
    try {
      window.localStorage.setItem(storageKey(projectId), signature)
    } catch {
      // Dismissed for this visit only.
    }
  }

  return (
    <AnimatePresence initial={false}>
      {cleaned.length > 0 && visibleFor === id && (
        <motion.div
          key={id}
          role="status"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: reduceMotion ? 1 : 0.98 }}
          transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
          className={cn(
            'flex items-start gap-3 rounded-2xl border border-border bg-muted/50 py-2 pr-2 pl-4 text-sm text-muted-foreground',
            className,
          )}
        >
          <Info aria-hidden className="mt-1.5 size-4 shrink-0 text-primary" />
          <p className="min-w-0 flex-1 py-1 leading-relaxed wrap-break-word">
            {claimsSentence(cleaned)}
          </p>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss note"
            className="grid size-7 shrink-0 place-items-center rounded-full transition-[scale] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-muted [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground"
          >
            <X aria-hidden className="size-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
