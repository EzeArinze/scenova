import { z } from 'zod'

const cursorPayload = z.tuple([z.string().datetime(), z.string().uuid()])

export type ProjectCursor = { createdAt: Date; id: string }

export function encodeCursor(c: ProjectCursor): string {
  return Buffer.from(
    JSON.stringify([c.createdAt.toISOString(), c.id]),
  ).toString('base64url')
}

export function decodeCursor(raw: string): ProjectCursor | null {
  try {
    const json = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'))
    const parsed = cursorPayload.safeParse(json)
    if (!parsed.success) return null
    const [createdAt, id] = parsed.data
    return { createdAt: new Date(createdAt), id }
  } catch {
    return null
  }
}
