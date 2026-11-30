import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useServices } from '@/app/providers'
import { ROUTES } from '@/app/routes'
import { PageHeading } from '@/components/common/PageHeading'
import { SimulationScreen } from '@/components/simulation/SimulationScreen'
import { useT } from '@/hooks/useT'
import { NEW_APP_STEP_KEYS } from '../newAppSteps'
import { generationSteps } from '@/domain/steps'
import { useSimulationRunner } from '@/hooks/useSimulationRunner'
import { useWorkflowNavigation } from '@/hooks/useWorkflowNavigation'
import { LeaveGuard } from '@/layouts/LeaveGuard'
import { WorkflowGuard } from '@/layouts/WorkflowGuard'
import { WorkflowLayout } from '@/layouts/WorkflowLayout'
import { addPrefix, useNewAppDispatch, useNewAppState } from '@/state'
import type { ApplicationSource, GenerationAction, GenerationResult, GenerationStepId, SimulationAction } from '@/types'

const STEP_IDS: readonly GenerationStepId[] = generationSteps.map((step) => step.id)

function Generation({ source }: { source: ApplicationSource }) {
  const t = useT()
  const { applicationGeneration } = useServices()
  const state = useNewAppState()
  const dispatch = useNewAppDispatch()
  const navigate = useNavigate()
  const { returnToSelector } = useWorkflowNavigation('new-app')

  const dispatchSimulation = useCallback(
    (action: SimulationAction<GenerationStepId, GenerationResult>) => {
      const prefixed: GenerationAction = addPrefix('GENERATION', action)
      dispatch(prefixed)
    },
    [dispatch],
  )
  const goToResult = useCallback(() => void navigate(ROUTES.newApp.result), [navigate])

  const runner = useSimulationRunner({
    state: state.generation,
    stepIds: STEP_IDS,
    stepKind: 'generation',
    dispatch: dispatchSimulation,
    run: ({ runId, resumeFromStepIndex, onEvent, signal }) =>
      applicationGeneration.runGeneration({ source, runId, resumeFromStepIndex }, { onEvent }, { signal }),
    onCompleted: goToResult,
  })

  const goBack = () => {
    runner.cancel()
    void navigate(ROUTES.newApp.source)
  }

  return (
    <WorkflowLayout currentStep={1} stepLabelKeys={NEW_APP_STEP_KEYS} onReturnHome={() => returnToSelector({ reset: true })}>
      <LeaveGuard when={runner.isRunning} />
      <PageHeading
        title={t('shell.routeTitles.newAppGeneration')}
        description={
          source.kind === 'custom'
            ? t('newapp.generation.description', { name: source.requirements.name })
            : t('newapp.generation.descriptionTemplate')
        }
      />
      <SimulationScreen
        state={state.generation}
        stepKind="generation"
        onRetry={runner.retry}
        onBack={goBack}
        onContinue={goToResult}
        completionDescription={t('newapp.generation.completedDescription')}
      />
    </WorkflowLayout>
  )
}

/** New App-1: generación simulada de la aplicación (Req 9). */
export default function GenerationPage() {
  const { source } = useNewAppState()
  return (
    <WorkflowGuard allowed={source?.kind === 'template'} redirectTo={ROUTES.newApp.source} reason="workflow.redirect.noSource">
      {source?.kind === 'template' ? <Generation source={source} /> : null}
    </WorkflowGuard>
  )
}
