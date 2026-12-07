import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from '#/components/ui/toast'
import { authClient } from '#/lib/auth-client'
import { sessionsQuery } from '#/features/querries.ts/session-query'

export function useRevokeSession() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (token: string) => {
      const { error } = await authClient.revokeSession({ token })
      if (error)
        throw new Error(error.message || "Couldn't sign that device out.")
    },
    onError: (error) =>
      toast.add({ type: 'error', description: error.message }),
    onSettled: () => queryClient.invalidateQueries(sessionsQuery()),
  })
}

export function useRevokeOtherSessions() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => {
      const { error } = await authClient.revokeOtherSessions()
      if (error)
        throw new Error(error.message || "Couldn't sign the other devices out.")
    },
    onSuccess: () =>
      toast.add({
        type: 'success',
        description: 'Signed out of your other devices.',
      }),
    onError: (error) =>
      toast.add({ type: 'error', description: error.message }),
    onSettled: () => queryClient.invalidateQueries(sessionsQuery()),
  })
}
