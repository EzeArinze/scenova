import { getPresignedUrl } from '@tigrisdata/storage'
import db from '#/db'
import { DraftError } from './normalize'
import type { DraftImage } from './prompt'
import {
  isAllowedImageType,
  MAX_IMAGE_BYTES,
} from '#/utils/projects/image-rules'

/** The model sees at most this many photos (matches the composer's limit). */
const MAX_PHOTOS = 4

export async function loadPhotos(projectId: string): Promise<DraftImage[]> {
  const rows = await db.query.asset.findMany({
    where: (a, { and, eq, isNull }) =>
      and(
        eq(a.projectId, projectId),
        eq(a.kind, 'source_photo'),
        eq(a.status, 'ready'),
        isNull(a.deletedAt),
      ),
    orderBy: (a, { asc }) => asc(a.position),
    limit: MAX_PHOTOS,
  })

  const images: DraftImage[] = []
  for (const row of rows) {
    if (!isAllowedImageType(row.mime)) continue

    const { data, error } = await getPresignedUrl(row.storageKey, {
      operation: 'get',
      expiresIn: 5 * 60,
    })
    if (error || !data)
      throw new DraftError('error', 'Could not sign photo URL')

    const res = await fetch(data.url)
    if (!res.ok)
      throw new DraftError('error', `Photo fetch failed: ${res.status}`)
    const bytes = new Uint8Array(await res.arrayBuffer())
    // Upload rules already cap this; checked again because it is cheap.
    if (bytes.byteLength > MAX_IMAGE_BYTES) continue

    images.push({ bytes, mime: row.mime })
  }
  return images
}
