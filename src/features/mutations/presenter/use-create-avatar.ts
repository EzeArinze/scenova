import { useMutation, useQueryClient } from '@tanstack/react-query'
import { nanoid } from 'nanoid'
import { projectKeys } from '#/features/querries.ts/project-querries'
import { isAllowedImageType, makeUploadKey } from '#/utils/projects/image-rules'
import { uploadFile } from '../../image-s3-actions.ts/upload-file'
import { createPresenter } from '../../server/avatar/create-presenter'

type Input = {
  file: File
  name: string
  description: string
  onProgress: (percent: number) => void
}

export function useCreatePresenter({ userId }: { userId: string }) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ file, name, description, onProgress }: Input) => {
      if (!isAllowedImageType(file.type))
        throw new Error('Use a JPEG, PNG or WebP photo.')
      const key = makeUploadKey(userId, nanoid(), file.type)
      await uploadFile(file, key, onProgress)
      return createPresenter({
        data: {
          key,
          name,
          description: description || undefined,
          consent: true,
        },
      })
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: projectKeys.presenters }),
  })
}
