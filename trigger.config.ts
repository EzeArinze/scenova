import { defineConfig } from '@trigger.dev/sdk'

export default defineConfig({
  project: 'proj_ofmokdfdicuentkfajtr',
  runtime: 'node-24',
  logLevel: 'log',
  maxDuration: 3600,
  retries: {
    enabledInDev: true,
    default: {
      maxAttempts: 4,
      minTimeoutInMs: 10_000,
      maxTimeoutInMs: 60_000,
      factor: 2,
      randomize: true,
    },
  },
  dirs: ['src/trigger'],
})
