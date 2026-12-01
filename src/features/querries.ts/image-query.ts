import { infiniteQueryOptions } from '@tanstack/react-query'
import { getImages } from '../server/images'

// Signed URLs last 1 hour, so they are replaced a little before that.
const URL_LIFETIME = 45 * 60 * 1000

type ImagesPage = Awaited<ReturnType<typeof getImages>>
export type ImageItem = ImagesPage['items'][number]

export const imagesKey = ['images'] as const

export const imagesQuery = infiniteQueryOptions({
  queryKey: imagesKey,
  queryFn: ({ pageParam }) => getImages({ data: { cursor: pageParam } }),
  initialPageParam: undefined as string | undefined,
  getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  staleTime: URL_LIFETIME,
  refetchInterval: URL_LIFETIME,
})
