import { useMutation } from '@tanstack/react-query'
import { toast } from '#/components/ui/toast'
// CHECK: import authClient from wherever your auth client file lives.
import { authClient } from '#/lib/auth-client'

export function useUpdateProfile() {
  return useMutation({
    mutationFn: async (name: string) => {
      const { error } = await authClient.updateUser({ name })
      if (error) {
        throw new Error(error.message || "Couldn't save your name. Try again.")
      }
    },

    onSuccess: () => {
      toast.add({ type: 'success', description: 'Name saved.' })
    },
  })
}
