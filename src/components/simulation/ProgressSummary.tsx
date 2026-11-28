import { Progress } from '@/components/ui/progress'
import { useT } from '@/hooks/useT'
import { cn } from '@/utils/cn'
interface ProgressSummaryProps {
  /** Entero de 0 a 100. Se limita a ese rango. */
  percent: number
  /** Nombre accesible de la barra. */
  label?: string
  /** Texto de estado visible junto al porcentaje (por ejemplo, "En ejecución"). */
  statusLabel?: string
  /** Sin transición en la barra. Por defecto sigue `prefers-reduced-motion`. */
  reducedMotion?: boolean
  className?: string
}
/** Barra de progreso global (role `progressbar`, 0 a 100) con el valor también en texto. */
export function ProgressSummary({ percent, label, statusLabel, reducedMotion = false, className }: ProgressSummaryProps) {
  const t = useT()
  const value = Math.min(100, Math.max(0, Math.round(percent)))
  const name = label ?? t('workflow.simulation.progressBar')
  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium text-foreground">{statusLabel ?? name}</span>
        <span className="font-semibold tabular-nums text-foreground">{t('workflow.simulation.percentValue', { percent: value })}</span>
      </div>
      <Progress value={value} aria-label={name} className={reducedMotion ? '[&>*]:transition-none' : undefined} />
    </div>
  )
}
