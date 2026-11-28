import { stepNameKey, type StepKind } from '@/domain/steps'
import { useBreakpoint } from '@/hooks/useBreakpoint'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useT } from '@/hooks/useT'
import type { SimulationState } from '@/types'
import { cn } from '@/utils/cn'
import { ActivityMessage } from './ActivityMessage'
import { CompletionPanel } from './CompletionPanel'
import { ProgressSummary } from './ProgressSummary'
import { ProgressTimeline } from './ProgressTimeline'
import { SimulationErrorPanel } from './SimulationErrorPanel'
interface SimulationScreenProps<TStepId extends string, TResult> {
  state: SimulationState<TStepId, TResult>
  stepKind: StepKind
  onRetry: () => void
  onBack: () => void
  onContinue: () => void
  completionDescription?: string
}
/**
 * Pantalla de simulación compartida por evaluación y generación (design 8.4). En móvil el resumen queda fijo bajo
 * el encabezado y la línea de tiempo sigue al paso actual; desde 1024 px hay dos columnas.
 * Todo el texto se resuelve al renderizar desde ids, estados y descriptores (design 20.3).
 */
export function SimulationScreen<TStepId extends string, TResult>({
  state,
  stepKind,
  onRetry,
  onBack,
  onContinue,
  completionDescription,
}: SimulationScreenProps<TStepId, TResult>) {
  const t = useT()
  const reducedMotion = useReducedMotion()
  const layout = useBreakpoint()
  const failedStep = state.steps.find((step) => step.status === 'failed')
  const current = state.steps[state.currentStepIndex]
  const total = state.steps.length
  return (
    <div className="grid gap-4 lg:grid-cols-12 lg:items-start lg:gap-6" data-layout={layout}>
      <div
        className={cn(
          'sticky top-16 z-20 -mx-4 space-y-2 border-b bg-background/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6',
          'lg:static lg:z-auto lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:mx-0 lg:rounded-xl lg:border lg:bg-card lg:p-5 lg:backdrop-blur-none',
        )}
      >
        <ProgressSummary percent={state.percent} statusLabel={t(`workflow.simulationStatus.${state.status}`)} reducedMotion={reducedMotion} />
        {current && state.status !== 'idle' ? (
          <p className="text-sm font-medium text-foreground">
            {t('workflow.simulation.currentStep', {
              position: state.currentStepIndex + 1,
              total,
              label: t(stepNameKey(stepKind, current.id)),
            })}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">{t('workflow.simulation.waiting')}</p>
        )}
        <ActivityMessage message={state.status === 'running' ? state.activityMessage : null} />
      </div>
      <div className="lg:col-span-7 lg:col-start-1 lg:row-span-2 lg:row-start-1">
        <ProgressTimeline steps={state.steps} stepKind={stepKind} reducedMotion={reducedMotion} />
      </div>
      {state.status === 'failed' || state.status === 'completed' ? (
        <div className="lg:col-span-5 lg:col-start-8 lg:row-start-2">
          {state.status === 'failed' && state.error ? (
            <SimulationErrorPanel
              error={state.error}
              failedStepLabel={failedStep ? t(stepNameKey(stepKind, failedStep.id)) : undefined}
              onRetry={onRetry}
              onBack={onBack}
            />
          ) : (
            <CompletionPanel onContinue={onContinue} description={completionDescription} />
          )}
        </div>
      ) : null}
    </div>
  )
}
