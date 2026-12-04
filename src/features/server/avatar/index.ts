import type db from '#/db'
import { asset, presenter } from '#/db/schema'
import { eq } from 'drizzle-orm'

export const MAX_PRESENTERS = 5
export const MAX_AVATAR_BYTES = 5 * 1024 * 1024
export const MIN_AVATAR_SIDE = 512
export const NAME_MAX = 40
export const DESCRIPTION_MAX = 120

export async function keyInUse(
  executor: Pick<typeof db, 'select'>,
  key: string,
) {
  const [inAsset] = await executor
    .select({ id: asset.id })
    .from(asset)
    .where(eq(asset.storageKey, key))
    .limit(1)

  if (inAsset) return true

  const [inPresenter] = await executor
    .select({ id: presenter.id })
    .from(presenter)
    .where(eq(presenter.storageKey, key))
    .limit(1)

  return Boolean(inPresenter)
}
