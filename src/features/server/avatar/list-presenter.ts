import db from '#/db'
import { UnauthorizedMiddleware } from '#/middleware/middleware'
import { createServerFn } from '@tanstack/react-start'
import { signRead } from '..'

export const listPresenters = createServerFn({ method: 'GET' })
  .middleware([UnauthorizedMiddleware])
  .handler(async ({ context }) => {
    const { id } = context.user

    const rows = await db.query.presenter.findMany({
      where: (p, { or, isNull, eq }) => or(isNull(p.userId), eq(p.userId, id)),
      orderBy: (p, { asc }) => asc(p.createdAt),
    })

    rows.sort((a, b) => Number(a.userId === null) - Number(b.userId === null))

    return Promise.all(
      rows.map(async (r) => ({
        id: r.id,
        name: r.name,
        description: r.description,
        builtIn: r.userId === null,
        imageUrl: await signRead(r.storageKey).catch(() => null),
      })),
    )
  })
