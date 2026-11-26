import db from '#/db'
import { UnauthorizedMiddleware } from '#/middleware/middleware'
import { createServerFn } from '@tanstack/react-start'
import { sql } from 'drizzle-orm'
import z from 'zod'
import { decodeCursor, encodeCursor } from './lib/cursor'

const params = z.object({
  limit: z.number().int().min(1).max(50).default(10),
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

export const getProjects = createServerFn({ method: 'GET' })
  .validator(params)
  .middleware([UnauthorizedMiddleware])
  .handler(async ({ context, data }) => {
    const userId = context.user.id
    const { limit, cursor } = data

    const rows = await db.query.project.findMany({
      where: (project, { and, eq, isNull }) =>
        and(
          eq(project.userId, userId),
          isNull(project.deletedAt),

          cursor
            ? sql`(${project.createdAt}, ${project.id}) < (${cursor.createdAt.toISOString()}::timestamptz, ${cursor.id}::uuid)`
            : undefined,
        ),

      columns: {
        id: true,
        mode: true,
        title: true,
        status: true,
        brief: true,
        settings: true,
        createdAt: true,
        updatedAt: true,
      },

      orderBy: (project, { desc }) => [
        desc(project.createdAt),
        desc(project.id),
      ],
      limit: limit + 1,
    })

    const hasMore = rows.length > limit
    const items = hasMore ? rows.slice(0, limit) : rows
    const last = items.at(-1)

    return {
      items,
      nextCursor:
        hasMore && last
          ? encodeCursor({ createdAt: last.createdAt, id: last.id })
          : null,
    }
  })
