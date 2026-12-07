import { betterAuth } from 'better-auth/minimal'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { magicLink } from 'better-auth/plugins'
import { tasks } from '@trigger.dev/sdk'
import db from '#/db'
import {
  assertCanDeleteAccount,
  initializeAccountCleanUp,
} from '#/features/account/assert-can-delete'
import { env } from './env/server'
import { APIError, createAuthMiddleware } from 'better-auth/api'

export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  database: drizzleAdapter(db, {
    provider: 'pg',
  }),
  socialProviders: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
    },
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
  user: {
    deleteUser: {
      enabled: true,
      sendDeleteAccountVerification: async ({ user, url }) => {
        console.log(user.email, url)
      },

      beforeDelete: async (user) => {
        await assertCanDeleteAccount(user.id)

        await initializeAccountCleanUp({ userId: user.id })
      },
      afterDelete: async (user) => {
        console.log('User deleted', user.id)
        try {
          await tasks.trigger('delete-user-files', { userId: user.id })
        } catch {}
      },
    },
  },
  rateLimit: {
    enabled: true,
    max: 20,
    window: 60,
  },
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      const email =
        typeof ctx.body?.email === 'string'
          ? ctx.body.email.trim().toLowerCase()
          : ''

      if (/@([a-z0-9-]+\.)*example\.(com|org|net)$/.test(email)) {
        throw new APIError('BAD_REQUEST', {
          message: 'Email must be a real one',
        })
      }
    }),
  },
  plugins: [
    tanstackStartCookies(),
    magicLink({
      sendMagicLink: async ({ email, url }) => {
        // send email to user
        console.log(email, url)
      },
    }),
  ],
})

export type UserAuthType = typeof auth.$Infer.Session.user
