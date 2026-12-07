import { queryOptions } from '@tanstack/react-query'
import { authClient } from '#/lib/auth-client'

export const sessionsQuery = () =>
  queryOptions({
    queryKey: ['account', 'sessions'],
    queryFn: async () => {
      const { data, error } = await authClient.listSessions()
      if (error || data.length < 1) {
        throw new Error(error?.message || "Couldn't load your devices.")
      }
      return [...data].sort(
        (a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt),
      )
    },
    staleTime: 30_000,
  })
