import { index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'

export const sceneRewrite = pgTable(
  'scene_rewrite',
  {
    id: uuid().primaryKey().defaultRandom(),
    userId: text('user_id').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index('scene_rewrite_user_created_idx').on(t.userId, t.createdAt)],
)
