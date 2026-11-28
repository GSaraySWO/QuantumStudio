import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'
interface LabeledValueProps {
  label: string
  value: ReactNode
  className?: string
}
/** Par etiqueta y valor con semántica de lista de definición. Admite texto largo sin desbordar. */
export function LabeledValue({ label, value, className }: LabeledValueProps) {
  return (
    <dl className={cn('min-w-0 space-y-0.5', className)}>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words font-medium text-foreground">{value}</dd>
    </dl>
  )
}
