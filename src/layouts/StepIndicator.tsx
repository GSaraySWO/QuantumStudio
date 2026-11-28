import { cn } from '@/utils/cn'
import { useBreakpoint } from '@/hooks/useBreakpoint'
import { useT } from '@/hooks/useT'
import type { MessageKey } from '@/i18n/keys'
interface StepIndicatorProps {
  /** Índice del paso actual, desde 0. */
  current: number
  /** Clave del nombre de cada paso, en orden. Su longitud es el total ("Paso N de 3"). */
  labelKeys: readonly MessageKey[]
}
/**
 * Indicador de paso del flujo (Req 3.1, 3.10). El paso actual lleva `aria-current="step"`.
 * En móvil solo se muestra el nombre del paso actual para evitar desbordes; desde tablet se muestran todos.
 */
export function StepIndicator({ current, labelKeys }: StepIndicatorProps) {
  const t = useT()
  const compact = useBreakpoint() === 'mobile'
  return (
    <nav aria-label={t('shell.workflowProgress')} className="space-y-2">
      <p className="text-sm font-semibold text-primary">{t('shell.stepOf', { current: current + 1, total: labelKeys.length })}</p>
      <ol className="flex flex-wrap gap-2">
        {labelKeys.map((labelKey, index) => {
          if (compact && index !== current) return null
          const isCurrent = index === current
          return (
            <li
              key={labelKey}
              aria-current={isCurrent ? 'step' : undefined}
              className={cn(
                'flex min-h-8 items-center gap-2 rounded-full border px-3 text-sm',
                isCurrent ? 'border-primary bg-primary-soft font-semibold text-primary' : 'text-muted-foreground',
              )}
            >
              <span className="tabular-nums">{index + 1}.</span>
              <span>{t(labelKey)}</span>
              {index < current ? <span className="sr-only">({t('workflow.status.completed')})</span> : null}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
