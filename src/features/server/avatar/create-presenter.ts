import { createServerFn } from '@tanstack/react-start'
import { count, eq, sql } from 'drizzle-orm'
import { z } from 'zod'
import { head, remove } from '@tigrisdata/storage'
import db from '#/db'
import { presenter } from '#/db/schema'
import {
  DESCRIPTION_MAX,
  keyInUse,
  MAX_AVATAR_BYTES,
  MAX_PRESENTERS,
  NAME_MAX,
} from './index'
import { UnauthorizedMiddleware } from '#/middleware/middleware'
import {
  isAllowedImageType,
  isValidUploadKey,
} from '#/utils/projects/image-rules'
import { AppError } from '#/utils/error'

const input = z.object({
  key: z.string().max(256),
  name: z.string().trim().min(1).max(NAME_MAX),
  description: z.string().trim().max(DESCRIPTION_MAX).optional(),
  consent: z.literal(true),
})

const IN_USE = 'This file is already in use.'

export const createPresenter = createServerFn({ method: 'POST' })
  .middleware([UnauthorizedMiddleware])
  .validator(input)
  .handler(async ({ data, context }) => {
    const userId = context.user.id
    const { key } = data

    if (!isValidUploadKey(key, userId)) throw new AppError('Invalid file.')

    // Checked before anything is removed: a key that belongs to a project
    // photo must never be deleted from here.
    if (await keyInUse(db, key)) throw new AppError(IN_USE)

    const { data: meta, error } = await head(key)

    if (error || !meta) throw new AppError('Upload not found.')

    if (!isAllowedImageType(meta.contentType) || meta.size > MAX_AVATAR_BYTES) {
      await remove(key).catch(() => undefined)
      throw new AppError('Use a JPEG, PNG or WebP photo under 5 MB.')
    }

    const result = await db.transaction(async (tx) => {
      await tx.execute(sql`select pg_advisory_xact_lock(hashtext(${userId}))`)
      if (await keyInUse(tx, key)) return 'in_use' as const

      const [{ total }] = await tx
        .select({ total: count() })
        .from(presenter)
        .where(eq(presenter.userId, userId))

      if (total >= MAX_PRESENTERS) return 'limit' as const

      const [row] = await tx
        .insert(presenter)
        .values({
          userId,
          name: data.name,
          description: data.description || null,
          storageKey: key,
          mime: meta.contentType,
          bytes: meta.size,
          consentAt: new Date(),
        })
        .returning({ id: presenter.id })
      return row
    })

    if (result === 'in_use') throw new AppError(IN_USE)
    if (result === 'limit') {
      await remove(key).catch(() => undefined)
      throw new AppError(
        `You can have up to ${MAX_PRESENTERS} avatars. Delete one to add another.`,
      )
    }
    return result
  })
