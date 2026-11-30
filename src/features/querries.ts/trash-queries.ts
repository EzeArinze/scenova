import { queryOptions } from '@tanstack/react-query'
import { getTrash } from '../server/trash'

export type TrashItem = Awaited<ReturnType<typeof getTrash>>[number]

export const trashQuery = queryOptions({
  queryKey: ['trash'],
  queryFn: () => getTrash(),
})
