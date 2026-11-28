import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useServices } from '@/app/providers'
import { ROUTES } from '@/app/routes'
import { PageHeading } from '@/components/common/PageHeading'
import { SimulationScreen } from '@/components/simulation/SimulationScreen'
import { useT } from '@/hooks/useT'
import { MODERNIZATION_STEP_KEYS } from '../modernizationSteps'
import { assessmentSteps } from '@/domain/steps'
import { useSimulationRunner } from '@/hooks/useSimulationRunner'
import { useWorkflowNavigation } from '@/hooks/useWorkflowNavigation'
import { LeaveGuard } from '@/layouts/LeaveGuard'
import { WorkflowGuard } from '@/layouts/WorkflowGuard'
import { WorkflowLayout } from '@/layouts/WorkflowLayout'
import { addPrefix, useModernizationDispatch, useModernizationState } from '@/state'
import type { AssessmentAction, LegacyApplication, SimulationAction, AssessmentResult, AssessmentStepId } from '@/types'

const STEP_IDS: readonly AssessmentStepId[] = assessmentSteps.map((step) => step.id)

function Assessment({ application }: { application: LegacyApplication }) {
  const t = useT()
  const { modernization } = useServices()
  const state = useModernizationState()
  const dispatch = useModernizationDispatch()
  const navigate = useNavigate()
  const { returnToSelector } = useWorkflowNavigation('modernization')

  const dispatchSimulation = useCallback(
    (action: SimulationAction<AssessmentStepId, AssessmentResult>) => {
      const prefixed: AssessmentAction = addPrefix('ASSESSMENT', action)
      dispatch(prefixed)
    },
    [dispatch],
  )
  const goToReport = useCallback(() => void navigate(ROUTES.modernization.report), [navigate])

  const runner = useSimulationRunner({
    state: state.assessment,
    stepIds: STEP_IDS,
    stepKind: 'assessment',
    dispatch: dispatchSimulation,
    run: ({ runId, resumeFromStepIndex, onEvent, signal }) =>
      modernization.runAssessment({ application, runId, resumeFromStepIndex }, { onEvent }, { signal }),
    onCompleted: goToReport,
  })

  const goBack = () => {
    runner.cancel()
    void navigate(ROUTES.modernization.applications)
  }

  return (
    <WorkflowLayout currentStep={1} stepLabelKeys={MODERNIZATION_STEP_KEYS} onReturnHome={() => returnToSelector({ reset: true })}>
      <LeaveGuard when={runner.isRunning} />
      <PageHeading
        title={t('shell.routeTitles.modernizationAssessment')}
        description={t('modernization.assessment.description', { name: { key: application.nameKey } })}
      />
      <SimulationScreen
        state={state.assessment}
        stepKind="assessment"
        onRetry={runner.retry}
        onBack={goBack}
        onContinue={goToReport}
        completionDescription={t('modernization.assessment.completedDescription')}
      />
    </WorkflowLayout>
  )
}

/** Modernization-1: evaluación simulada de la aplicación seleccionada (Req 5). */
export default function AssessmentPage() {
  const { selectedApplication } = useModernizationState()
  return (
    <WorkflowGuard allowed={selectedApplication !== null} redirectTo={ROUTES.modernization.applications} reason="workflow.redirect.noApplication">
      {selectedApplication ? <Assessment application={selectedApplication} /> : null}
    </WorkflowGuard>
  )
}
