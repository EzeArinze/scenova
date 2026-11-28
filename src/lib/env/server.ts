import { createEnv } from '@t3-oss/env-core'
import { z } from 'zod'

export const env = createEnv({
  server: {
    DATABASE_URL: z.url().min(1),
    BETTER_AUTH_SECRET: z.string().min(1),
    BETTER_AUTH_URL: z.string().min(1),
    NEON_REALTIME_SECRET: z.string().min(1),
    NEON_REALTIME_URL: z.string().min(1),
    GOOGLE_CLIENT_ID: z.string().min(1),
    GOOGLE_CLIENT_SECRET: z.string().min(1),
    TIGRIS_STORAGE_ENDPOINT: z.string().min(1),
    GEMINI_API_KEY: z.string().min(1),
    TRIGGER_SECRET_KEY: z.string().min(1),
    GEMINI_MODEL: z.string().min(1),
  },

  runtimeEnv: process.env,
})
