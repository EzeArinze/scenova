import { integer, pgTable, text, timestamp } from 'drizzle-orm/pg-core'

export const fileDeletion = pgTable('file_deletion', {
  storageKey: text('storage_key').primaryKey(),
  attempts: integer('attempts').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
})
