import { useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { ROUTES } from '@/app/routes'
import { PageHeading } from '@/components/common/PageHeading'
import { Button } from '@/components/ui/button'
import { useT } from '@/hooks/useT'
import { MODERNIZATION_STEP_KEYS } from '../modernizationSteps'
import { useWorkflowNavigation } from '@/hooks/useWorkflowNavigation'
import { WorkflowLayout } from '@/layouts/WorkflowLayout'
import { readRedirectReason } from '@/layouts/WorkflowGuard'
import { selectCanStartAssessment, useModernizationState } from '@/state'
import { useLocation } from 'react-router-dom'
import { LegacyCatalogView } from '../components/LegacyCatalogView'
import { useLegacyCatalog } from '../hooks/useLegacyCatalog'

/** Modernization-0: catálogo, búsqueda, filtros y selección (Req 4). */
export default function LegacySelectionPage() {
  const t = useT()
  const catalog = useLegacyCatalog()
  const state = useModernizationState()
  const navigate = useNavigate()
  const location = useLocation()
  const { returnToSelector } = useWorkflowNavigation('modernization')
  const navigating = useRef(false)
  const canStart = selectCanStartAssessment(state)

  const start = () => {
    // Evita que una doble activación navegue dos veces (Req 17.6, edge case 4).
    if (!canStart || navigating.current) return
    navigating.current = true
    void navigate(ROUTES.modernization.assessment)
  }

  return (
    <WorkflowLayout
      currentStep={0}
      stepLabelKeys={MODERNIZATION_STEP_KEYS}
      onReturnHome={() => returnToSelector({ reset: true })}
      redirectMessage={readRedirectReason(location.state)}
    >
      <PageHeading title={t('shell.routeTitles.modernizationApplications')} description={t('modernization.catalog.description')} />
      <LegacyCatalogView catalog={catalog} />
      <div className="sticky bottom-0 z-10 -mx-4 border-t bg-background/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:px-0">
        <Button type="button" size="lg" className="w-full sm:w-auto" disabled={!canStart} onClick={start}>
          {t('modernization.catalog.start')}
          <ArrowRight aria-hidden="true" />
        </Button>
      </div>
    </WorkflowLayout>
  )
}
