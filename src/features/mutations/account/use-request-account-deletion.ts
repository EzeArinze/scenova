import { useMutation } from '@tanstack/react-query'
import { authClient } from '#/lib/auth-client'
import { checkCanDeleteAccount } from '#/features/server/account/check-can-delete-account'

export function useRequestAccountDeletion() {
  return useMutation({
    mutationFn: async () => {
      const check = await checkCanDeleteAccount()
      if (!check.ok) throw new Error(check.message)

      const { error } = await authClient.deleteUser({
        callbackURL: '/?deleted=1',
      })
      if (error) {
        throw new Error(
          error.message || "Couldn't send the confirmation email. Try again.",
        )
      }
    },
  })
}
