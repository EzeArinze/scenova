import { createServerFn } from '@tanstack/react-start'
import { and, desc, eq, inArray, isNull, sql } from 'drizzle-orm'
import { z } from 'zod'
import db from '#/db'
import { asset, project } from '#/db/schema'
// CHECK: point these two imports at your cursor helpers and signRead.
import {
  decodeCursor,
  encodeCursor,
} from '#/features/server/projects/lib/cursor'
import { UnauthorizedMiddleware } from '#/middleware/middleware'
import { signRead } from '../projects/get_project'

const params = z.object({
  limit: z.number().int().min(1).max(48).default(24),
  cursor: z
    .string()
    .max(256)
    .transform((raw, ctx) => {
      const decoded = decodeCursor(raw)
      if (!decoded) {
        ctx.addIssue({ code: 'custom', message: 'Invalid cursor' })
        return z.NEVER
      }
      return decoded
    })
    .nullish(),
})

export const getImages = createServerFn({ method: 'GET' })
  .middleware([UnauthorizedMiddleware])
  .validator(params)
  .handler(async ({ context, data }) => {
    const { limit, cursor } = data

    const rows = await db
      .select({
        id: asset.id,
        projectId: asset.projectId,
        kind: asset.kind,
        storageKey: asset.storageKey,
        width: asset.width,
        height: asset.height,
        createdAt: asset.createdAt,
      })
      .from(asset)
      .leftJoin(project, eq(asset.projectId, project.id))
      .where(
        and(
          eq(asset.userId, context.user.id),
          inArray(asset.kind, ['source_photo', 'still']),
          eq(asset.status, 'ready'),
          isNull(asset.deletedAt),
          // Hides trashed projects. Images with no project stay.
          isNull(project.deletedAt),
          cursor
            ? sql`(${asset.createdAt}, ${asset.id}) < (${cursor.createdAt.toISOString()}::timestamptz, ${cursor.id}::uuid)`
            : undefined,
        ),
      )
      .orderBy(desc(asset.createdAt), desc(asset.id))
      .limit(limit + 1)

    const page = rows.slice(0, limit)
    const last = page.at(-1)

    // An image that fails to sign is left out instead of failing the page.
    const signed = await Promise.all(
      page.map(async ({ storageKey, ...image }) => {
        const url = await signRead(storageKey).catch(() => null)
        return url ? { ...image, url } : null
      }),
    )

    return {
      items: signed.filter((image) => image !== null),
      nextCursor:
        rows.length > limit && last
          ? encodeCursor({ createdAt: last.createdAt, id: last.id })
          : null,
    }
  })
