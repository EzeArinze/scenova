import { MAX_AVATAR_BYTES, MIN_AVATAR_SIDE } from '#/features/server/avatar'
import { isAllowedImageType } from '#/utils/projects/image-rules'

export async function checkPhoto(file: File) {
  if (!isAllowedImageType(file.type)) return 'Use a JPEG, PNG or WebP photo.'
  if (file.size > MAX_AVATAR_BYTES) return 'The photo must be under 5 MB.'
  try {
    const bitmap = await createImageBitmap(file)
    const { width, height } = bitmap
    bitmap.close()
    if (Math.min(width, height) < MIN_AVATAR_SIDE) {
      return `The photo must be at least ${MIN_AVATAR_SIDE} px on its shorter side.`
    }
  } catch {
    return "We couldn't read this image. Try another."
  }
  return null
}
