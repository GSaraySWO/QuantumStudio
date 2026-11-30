import { useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { ROUTES } from '@/app/routes'
import { PageHeading } from '@/components/common/PageHeading'
import { Button } from '@/components/ui/button'
import { useT } from '@/hooks/useT'
import { NEW_APP_STEP_KEYS } from '../newAppSteps'
import { useWorkflowNavigation } from '@/hooks/useWorkflowNavigation'
import { readRedirectReason } from '@/layouts/WorkflowGuard'
import { WorkflowLayout } from '@/layouts/WorkflowLayout'
import { selectCanStartGeneration, useNewAppDispatch, useNewAppState } from '@/state'
import { SourceSwitch } from '../components/SourceSwitch'
import { TemplateGrid } from '../components/TemplateGrid'

/** New App-0: elección entre plantilla y requisitos personalizados (Req 7, 8). */
export default function AppSourcePage() {
  const t = useT()
  const state = useNewAppState()
  const dispatch = useNewAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { returnToSelector } = useWorkflowNavigation('new-app')
  const navigating = useRef(false)
  const canStart = selectCanStartGeneration(state)

  const generate = () => {
    if (navigating.current || state.mode !== 'template' || !state.selectedTemplateId) return
    navigating.current = true
    dispatch({ type: 'CONFIRM_SOURCE', source: { kind: 'template', templateId: state.selectedTemplateId } })
    void navigate(ROUTES.newApp.generation)
  }

  return (
    <WorkflowLayout
      currentStep={0}
      stepLabelKeys={NEW_APP_STEP_KEYS}
      onReturnHome={() => returnToSelector({ reset: true })}
      redirectMessage={readRedirectReason(location.state)}
    >
      <PageHeading title={t('shell.routeTitles.newAppSource')} description={t('newapp.source.description')} />
      <SourceSwitch
        mode={state.mode}
        onModeChange={(mode) => dispatch({ type: 'SET_MODE', mode })}
        templates={<TemplateGrid selectedId={state.selectedTemplateId} onSelect={(templateId) => dispatch({ type: 'SELECT_TEMPLATE', templateId })} />}
        custom={
          <div className="space-y-2 rounded-xl border bg-card p-6">
            <h2 className="text-lg font-semibold">{t('newapp.source.customComingSoon')}</h2>
            <p className="text-sm text-muted-foreground">{t('newapp.source.customComingSoonDescription')}</p>
          </div>
        }
      />
      <div className="sticky bottom-0 z-10 -mx-4 border-t bg-background/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:px-0">
        <Button
          type="button"
          size="lg"
          variant="ai"
          className="w-full sm:w-auto"
          disabled={!canStart}
          onClick={generate}
        >
          <Sparkles aria-hidden="true" />
          {t('newapp.source.generate')}
        </Button>
      </div>
    </WorkflowLayout>
  )
}
