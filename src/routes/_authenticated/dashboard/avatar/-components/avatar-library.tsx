import { useSuspenseQuery } from '@tanstack/react-query'
import { UserRound } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { presentersQuery } from '#/features/querries.ts/project-querries'
import { toPresenterView } from '#/helpers/to-project'
import { MAX_PRESENTERS } from '#/features/server/avatar'
import { AddButton } from './add-avatar-button'
import { AvatarTile } from './avatar-tiles'
import { useState } from 'react'
import { AddAvatarDialog } from '#/components/avatars/add-avatar-dialog'

export const avatar_library_grid =
  'grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'

export function AvatarLibrary() {
  const { data } = useSuspenseQuery(presentersQuery())
  const reduceMotion = useReducedMotion()
  const [adding, setAdding] = useState(false)

  const avatars = data.filter((row) => !row.builtIn).map(toPresenterView)
  const atLimit = avatars.length >= MAX_PRESENTERS

  return (
    <div className="flex flex-col gap-6 py-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-2xl">Avatars</h1>
          <p className="text-sm text-muted-foreground">
            Presenters for your UGC ads. {avatars.length} of {MAX_PRESENTERS}{' '}
            used.
          </p>
        </div>
        {avatars.length > 0 && (
          <AddButton onAdd={() => setAdding(true)} disabled={atLimit} />
        )}
      </header>

      {avatars.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-4 py-16 text-center">
          <UserRound className="size-8 text-muted-foreground" aria-hidden />
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-xl">No avatars yet</h2>
            <p className="max-w-sm text-sm text-muted-foreground">
              Add a photo of the person who will present your UGC ads.
            </p>
          </div>
          <AddButton onAdd={() => setAdding(true)} disabled={false} />
        </div>
      ) : (
        <>
          {atLimit && (
            <p className="text-sm text-muted-foreground">
              You've reached the limit. Delete an avatar to add another.
            </p>
          )}
          <ul className={avatar_library_grid}>
            {avatars.map((avatar, index) => (
              <motion.li
                key={avatar.id}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.25,
                  ease: [0.23, 1, 0.32, 1],
                  delay: Math.min(index, 6) * 0.04,
                }}
              >
                <AvatarTile avatar={avatar} />
              </motion.li>
            ))}
          </ul>
        </>
      )}
      {adding && <AddAvatarDialog onClose={() => setAdding(false)} />}
    </div>
  )
}
