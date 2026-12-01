import { schedules, task } from '@trigger.dev/sdk'
import { TRASH_DAYS } from '../features/server/trash/constant'
import { deleteQueuedFiles } from '../features/server/trash/delete-queued-file'
import { purgeExpiredProjects } from '../features/server/trash/purge-projects'

export const deleteFilesTask = task({
  id: 'delete-files',
  retry: { maxAttempts: 3 },
  run: async () => ({ files: await deleteQueuedFiles() }),
})

export const emptyTrashTask = schedules.task({
  id: 'empty-trash',
  cron: {
    pattern: '0 3 * * *',
    window: '60m',
  },
  run: async () => {
    const projects = await purgeExpiredProjects(TRASH_DAYS)
    const files = await deleteQueuedFiles(1000)
    return { projects, files }
  },
})
