import { schedules, task } from '@trigger.dev/sdk'
import { TRASH_DAYS } from '../features/server/trash/constant'
import { deleteQueuedFiles } from '../features/server/trash/delete-queued-file'
import { purgeExpiredProjects } from '../features/server/trash/purge-projects'

export const deleteFilesTask = task({
  id: 'delete-files',
  retry: { maxAttempts: 3 },
  run: async () => ({ files: await deleteQueuedFiles() }),
})

/** Daily at 03:00 UTC: empties old Trash and picks up any files left over. */
export const emptyTrashTask = schedules.task({
  id: 'empty-trash',
  cron: '0 3 * * *',
  run: async () => {
    const projects = await purgeExpiredProjects(TRASH_DAYS)
    const files = await deleteQueuedFiles(1000)
    return { projects, files }
  },
})
