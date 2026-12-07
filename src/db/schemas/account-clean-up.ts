import { pgTable, text, timestamp } from 'drizzle-orm/pg-core'

export const accountCleanup = pgTable('account_cleanup', {
  userId: text('user_id').primaryKey(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
})
