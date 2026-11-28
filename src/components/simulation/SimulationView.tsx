import { stepNameKey, type StepKind } from '@/domain/steps'
import { useT } from '@/hooks/useT'
import type { SimulationState } from '@/types'
import { ActivityMessage } from './ActivityMessage'
import { CompletionPanel } from './CompletionPanel'
import { ProgressSummary } from './ProgressSummary'
import { ProgressTimeline } from './ProgressTimeline'
import { SimulationErrorPanel } from './SimulationErrorPanel'
interface SimulationViewProps<TStepId extends string, TResult> {
  state: SimulationState<TStepId, TResult>
  stepKind: StepKind
  onRetry: () => void
  onBack: () => void
  onContinue: () => void
  completionDescription?: string
  reducedMotion?: boolean
}
/**
 * Composición presentacional de una simulación (design 8): progreso, actividad, pasos y el panel final.
 * No conoce evaluación ni generación: el mismo componente sirve para ambos conjuntos de pasos.
 */
export function SimulationView<TStepId extends string, TResult>({
  state,
  stepKind,
  onRetry,
  onBack,
  onContinue,
  completionDescription,
  reducedMotion,
}: SimulationViewProps<TStepId, TResult>) {
  const t = useT()
  const failedStep = state.steps.find((step) => step.status === 'failed')
  return (
    <div className="space-y-4 md:space-y-6">
      <ProgressSummary percent={state.percent} statusLabel={t(`workflow.simulationStatus.${state.status}`)} reducedMotion={reducedMotion} />
      <ActivityMessage message={state.status === 'running' ? state.activityMessage : null} />
      <ProgressTimeline steps={state.steps} stepKind={stepKind} reducedMotion={reducedMotion} />
      {state.status === 'failed' && state.error ? (
        <SimulationErrorPanel
          error={state.error}
          failedStepLabel={failedStep ? t(stepNameKey(stepKind, failedStep.id)) : undefined}
          onRetry={onRetry}
          onBack={onBack}
        />
      ) : null}
      {state.status === 'completed' ? <CompletionPanel onContinue={onContinue} description={completionDescription} /> : null}
    </div>
  )
}
