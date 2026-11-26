import { useMemo } from 'react'
import { useSuspenseQueries } from '@tanstack/react-query'
import { MotionConfig } from 'motion/react'
import {
  presentersQuery,
  projectPhotosQuery,
  projectQuery,
} from '#/features/querries.ts/project-querries'
import { ProjectHeader } from './project-header'
import { DraftingView } from './drafting-view'
import { StoryboardView } from './storyboard'
import { toPresenterView } from '#/helpers/to-project'
import { toProjectView } from '#/features/server/helpers'
import { FailedView } from './failed-view'

export default function ProjectView({ project_id }: { project_id: string }) {
  const [{ data }, { data: photos }, { data: presenterRows }] =
    useSuspenseQueries({
      queries: [
        projectQuery(project_id),
        projectPhotosQuery(project_id),
        presentersQuery(),
      ],
    })

  const presenters = useMemo(
    () => presenterRows.map(toPresenterView),
    [presenterRows],
  )

  const project = useMemo(
    () =>
      toProjectView({
        project: data.project,
        scenes: data.scenes,
        photoUrls: photos.map((p) => p.url),
      }),
    [data, photos],
  )

  // Drafting gave up: say why and offer Try again (only when trying again can help).
  if (data.project.status === 'failed') {
    return (
      <FailedView
        projectId={project_id}
        name={data.project.title}
        reason={data.project.failureReason}
      />
    )
  }

  // Generating and done have no screens yet (later steps).
  if (!project) {
    return (
      <div className="grid min-h-full place-items-center px-4 py-20 text-center">
        <div className="max-w-sm space-y-3">
          <h1 className="font-serif text-3xl font-medium">
            {data.project.title}
          </h1>
          <p className="text-muted-foreground">
            This ad is past the storyboard. Its progress and results screens are
            built in a later step.
          </p>
        </div>
      </div>
    )
  }

  function handleGenerate() {
    // TODO (render step): hold credits, start the render, move to Generating.
    console.info('generate', project_id)
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-full flex-col gap-7 px-4 pb-14 md:px-8">
        <ProjectHeader name={project.name} status={project.status} />
        {project.status === 'drafting' ? (
          <DraftingView key="drafting" project={project} />
        ) : (
          <StoryboardView
            key="ready"
            project={project}
            presenters={presenters}
            onGenerate={handleGenerate}
          />
        )}
      </div>
    </MotionConfig>
  )
}
