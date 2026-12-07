import { betterAuth } from 'better-auth/minimal'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { magicLink } from 'better-auth/plugins'
import { tasks } from '@trigger.dev/sdk'
import db from '#/db'
import { accountCleanup } from '#/db/schema'
import { assertCanDeleteAccount } from '#/features/account/assert-can-delete'
import type { deleteUserFilesTask } from '#/trigger/account'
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
      // Throwing here stops the deletion.
      beforeDelete: async (user) => {
        await assertCanDeleteAccount(user.id)

        await db
          .insert(accountCleanup)
          .values({ userId: user.id })
          .onConflictDoNothing()
      },
      afterDelete: async (user) => {
        try {
          await tasks.trigger<typeof deleteUserFilesTask>('delete-user-files', {
            userId: user.id,
          })
        } catch (error) {
          console.error('Could not start delete-user-files', error)
        }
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
      if (ctx.body?.email && ctx.body?.email.endsWith('@example.com')) {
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
