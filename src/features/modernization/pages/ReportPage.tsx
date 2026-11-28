import { Home, RotateCcw } from 'lucide-react'
import { ROUTES } from '@/app/routes'
import { PageHeading } from '@/components/common/PageHeading'
import { StatePanel } from '@/components/common/StatePanel'
import { ListSkeleton } from '@/components/common/Skeletons'
import { Button } from '@/components/ui/button'
import { useT } from '@/hooks/useT'
import { MODERNIZATION_STEP_KEYS } from '../modernizationSteps'
import { useWorkflowNavigation } from '@/hooks/useWorkflowNavigation'
import { WorkflowGuard } from '@/layouts/WorkflowGuard'
import { WorkflowLayout } from '@/layouts/WorkflowLayout'
import { useModernizationState } from '@/state'
import type { LegacyApplication } from '@/types'
import { ReportContent } from '../components/reportContent'
import { ReportMetadataList } from '../components/ReportMetadataList'
import { ReportSummary } from '../components/ReportSummary'
import { useReport } from '../hooks/useReport'

function Report({ application }: { application: LegacyApplication }) {
  const { report, retry } = useReport()
  const { returnToSelector } = useWorkflowNavigation('modernization')
  const t = useT()
  const restart = () => returnToSelector({ reset: true })

  let body
  if (report.status === 'error' && report.error) {
    body = (
      <StatePanel
        kind="error"
        title={t('modernization.report.errorTitle')}
        description={t.error(report.error)}
        onRetry={report.error.retryable ? retry : undefined}
      />
    )
  } else if (report.status === 'success' && report.data) {
    body = (
      <div className="space-y-4 md:space-y-6">
        <ReportSummary application={application} status={report.data.status} />
        <ReportMetadataList metadata={report.data} />
        <ReportContent application={application} metadata={report.data} />
      </div>
    )
  } else {
    body = <ListSkeleton label={t('modernization.report.loading')} rows={4} />
  }

  return (
    <WorkflowLayout currentStep={2} stepLabelKeys={MODERNIZATION_STEP_KEYS} onReturnHome={restart}>
      <PageHeading title={t('shell.routeTitles.modernizationReport')} description={t('modernization.report.description')} />
      {body}
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button type="button" onClick={restart}>
          <RotateCcw aria-hidden="true" />
          {t('modernization.report.restart')}
        </Button>
        <Button type="button" variant="outline" onClick={restart}>
          <Home aria-hidden="true" />
          {t('modernization.report.backToStart')}
        </Button>
      </div>
    </WorkflowLayout>
  )
}

/** Modernization-2: informe de la evaluación completada (Req 6). */
export default function ReportPage() {
  const { selectedApplication, assessment } = useModernizationState()
  const allowed = selectedApplication !== null && assessment.status === 'completed'
  return (
    <WorkflowGuard allowed={allowed} redirectTo={ROUTES.modernization.applications} reason="workflow.redirect.noAssessment">
      {selectedApplication ? <Report application={selectedApplication} /> : null}
    </WorkflowGuard>
  )
}
