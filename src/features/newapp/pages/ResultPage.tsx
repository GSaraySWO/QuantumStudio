import { RotateCcw } from 'lucide-react'
import { ROUTES } from '@/app/routes'
import { PageHeading } from '@/components/common/PageHeading'
import { Button } from '@/components/ui/button'
import { useT } from '@/hooks/useT'
import { NEW_APP_STEP_KEYS } from '../newAppSteps'
import { useWorkflowNavigation } from '@/hooks/useWorkflowNavigation'
import { WorkflowGuard } from '@/layouts/WorkflowGuard'
import { WorkflowLayout } from '@/layouts/WorkflowLayout'
import { useNewAppState } from '@/state'
import { ArchitectureSection } from '../architecture/ArchitectureSection'
import { GeneratedAppPanel } from '../components/GeneratedAppPanel'
import { CostComparisonSection } from '../cost/CostComparisonSection'
import { useResultArtifacts } from '../hooks/useResultArtifacts'

function Result() {
  const t = useT()
  const { artifacts, retryApplication, retryArchitecture, retryCost } = useResultArtifacts()
  const { returnToSelector } = useWorkflowNavigation('new-app')
  const restart = () => returnToSelector({ reset: true })
  const { application, architecture, costComparison } = artifacts
  const architectureBusy = architecture.status === 'loading' || architecture.status === 'idle'
  const costBusy = architectureBusy || costComparison.status === 'loading' || (architecture.status === 'success' && costComparison.status === 'idle')

  return (
    <WorkflowLayout currentStep={2} stepLabelKeys={NEW_APP_STEP_KEYS} onReturnHome={restart}>
      <PageHeading title={t('shell.routeTitles.newAppResult')} />
      <div className="space-y-8 md:space-y-12">
        <GeneratedAppPanel
          app={application.data}
          loading={application.status === 'loading' || application.status === 'idle'}
          error={application.error}
          onRetry={retryApplication}
        />
        <ArchitectureSection architecture={architecture.data} loading={architectureBusy} error={architecture.error} onRetry={retryArchitecture} />
        <CostComparisonSection
          cost={costComparison.data}
          loading={architecture.status !== 'error' && costBusy}
          error={costComparison.error}
          onRetry={retryCost}
        />
        <div>
          <Button type="button" onClick={restart}>
            <RotateCcw aria-hidden="true" />
            {t('newapp.result.restart')}
          </Button>
        </div>
      </div>
    </WorkflowLayout>
  )
}

/** New App-2: aplicación generada, arquitectura AWS propuesta y comparación de costos (Req 10 a 12). */
export default function ResultPage() {
  const { source, generation } = useNewAppState()
  return (
    <WorkflowGuard
      allowed={source?.kind === 'template' && generation.status === 'completed'}
      redirectTo={ROUTES.newApp.source}
      reason="workflow.redirect.noGeneration"
    >
      <Result />
    </WorkflowGuard>
  )
}
