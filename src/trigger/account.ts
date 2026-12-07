import { schedules, task } from '@trigger.dev/sdk'
import {
  sweepPendingAccountCleanups,
  sweepUserFiles,
} from '#/features/account/sweep-user-files'

export const deleteUserFilesTask = task({
  id: 'delete-user-files',
  retry: { maxAttempts: 5 },
  run: async ({ userId }: { userId: string }) => sweepUserFiles(userId),
})

/** Daily at 04:00 UTC: finishes any cleanup that did not run or did not finish. */
export const accountCleanupTask = schedules.task({
  id: 'account-cleanup',
  cron: '0 4 * * *',
  run: async () => ({ cleanups: await sweepPendingAccountCleanups() }),
})
