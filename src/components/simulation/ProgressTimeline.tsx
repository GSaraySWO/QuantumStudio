import { useEffect, useRef } from 'react'
import { CheckCircle2, Circle, Loader2, XCircle, type LucideIcon } from 'lucide-react'
import { stepNameKey, type StepKind } from '@/domain/steps'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import { useT } from '@/hooks/useT'
import type { StepProgress, StepStatus } from '@/types'
import { cn } from '@/utils/cn'
interface ProgressTimelineProps<TStepId extends string> {
  steps: readonly StepProgress<TStepId>[]
  /** Flujo de los pasos: el nombre de cada paso se resuelve por su id (8 o 10 pasos, design 19.8). */
  stepKind: StepKind
  ariaLabel?: string
  /** Fuerza el modo sin movimiento. Por defecto sigue `prefers-reduced-motion`. */
  reducedMotion?: boolean
  /** Altura máxima del contenedor con desplazamiento. */
  className?: string
}
const STATUS_ICON: Record<StepStatus, LucideIcon> = {
  pending: Circle,
  'in-progress': Loader2,
  completed: CheckCircle2,
  failed: XCircle,
}
const STATUS_COLOR: Record<StepStatus, string> = {
  pending: 'text-muted-foreground',
  'in-progress': 'text-primary',
  completed: 'text-success',
  failed: 'text-destructive',
}
/**
 * Lista ordenada de pasos. El estado se comunica con icono y texto (nunca solo con color);
 * el paso en curso lleva `aria-current="step"` y se mantiene visible dentro del contenedor con desplazamiento.
 */
export function ProgressTimeline<TStepId extends string>({
  steps,
  stepKind,
  ariaLabel,
  reducedMotion,
  className,
}: ProgressTimelineProps<TStepId>) {
  const t = useT()
  const systemReduced = useReducedMotion()
  const reduced = reducedMotion ?? systemReduced
  const activeRef = useRef<HTMLLIElement | null>(null)
  const activeIndex = steps.findIndex((s) => s.status === 'in-progress' || s.status === 'failed')
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' })
  }, [activeIndex, reduced])
  return (
    <div className={cn('max-h-80 overflow-y-auto rounded-xl border bg-card p-2 md:max-h-[28rem]', className)}>
      <ol aria-label={ariaLabel ?? t('workflow.simulation.stepList')} className="space-y-1">
        {steps.map((step, position) => {
          const Icon = STATUS_ICON[step.status]
          const isActive = position === activeIndex
          return (
            <li
              key={step.id}
              ref={isActive ? activeRef : undefined}
              aria-current={step.status === 'in-progress' ? 'step' : undefined}
              data-status={step.status}
              className={cn(
                'flex items-start gap-3 rounded-lg p-3',
                step.status === 'in-progress' && 'bg-primary-soft',
                step.status === 'failed' && 'bg-destructive/5',
                !reduced && 'transition-colors',
              )}
            >
              <Icon
                className={cn(
                  'mt-0.5 size-5 shrink-0',
                  STATUS_COLOR[step.status],
                  step.status === 'in-progress' && !reduced && 'animate-spin',
                )}
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="break-words font-medium text-foreground">{t(stepNameKey(stepKind, step.id))}</p>
                <p className={cn('text-sm', step.status === 'failed' ? 'font-medium text-destructive' : 'text-muted-foreground')}>
                  {t(`workflow.status.${step.status}`)}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
