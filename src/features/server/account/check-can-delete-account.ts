import { createServerFn } from '@tanstack/react-start'
import { UnauthorizedMiddleware } from '#/middleware/middleware'
import { assertCanDeleteAccount } from '#/features/account/assert-can-delete'

export const checkCanDeleteAccount = createServerFn({ method: 'POST' })
  .middleware([UnauthorizedMiddleware])
  .handler(async ({ context }) => {
    try {
      await assertCanDeleteAccount(context.user.id)
      return { ok: true as const }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Couldn't check your account."
      return { ok: false as const, message }
    }
  })
