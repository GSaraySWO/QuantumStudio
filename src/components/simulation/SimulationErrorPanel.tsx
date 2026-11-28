import type { ReactNode } from 'react'
import { StatePanel } from '@/components/common/StatePanel'
import { Button } from '@/components/ui/button'
import { useT } from '@/hooks/useT'
import type { ServiceError } from '@/types'
interface SimulationErrorPanelProps {
  error: ServiceError
  /** Etiqueta del paso que falló, si se conoce. */
  failedStepLabel?: string
  onRetry: () => void
  onBack: () => void
  retryLabel?: string
  backLabel?: string
  title?: string
}
/** Panel de error de una simulación: mensaje, reintento (si el error es reintentable) y regreso. */
export function SimulationErrorPanel({ error, failedStepLabel, onRetry, onBack, retryLabel, backLabel, title }: SimulationErrorPanelProps) {
  const t = useT()
  const description: ReactNode = (
    <>
      {failedStepLabel ? (
        <span className="mb-1 block font-medium text-foreground">{t('workflow.simulation.failedStep', { label: failedStepLabel })}</span>
      ) : null}
      {t.error(error)}
    </>
  )
  return (
    <StatePanel
      kind="error"
      title={title ?? t('workflow.simulation.errorTitle')}
      description={description}
      onRetry={error.retryable ? onRetry : undefined}
      retryLabel={retryLabel ?? t('common.actions.retry')}
      actions={
        <Button type="button" variant="outline" onClick={onBack}>
          {backLabel ?? t('common.actions.back')}
        </Button>
      }
    />
  )
}
