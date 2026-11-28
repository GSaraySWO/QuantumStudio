import type { ReactNode } from 'react'
import { Info } from 'lucide-react'
import { useT } from '@/hooks/useT'
import { cn } from '@/utils/cn'
interface DisclaimerBannerProps {
  children: ReactNode
  className?: string
}
/**
 * Aviso permanente (por ejemplo, datos simulados). Usa `role="note"` para no crear un landmark
 * complementario anidado en `main`. El texto exacto proviene del diccionario.
 */
export function DisclaimerBanner({ children, className }: DisclaimerBannerProps) {
  const t = useT()
  return (
    <div
      role="note"
      aria-label={t('common.disclaimerLabel')}
      className={cn('flex items-start gap-3 rounded-lg border border-primary/30 bg-primary-soft p-3 text-sm text-foreground md:p-4', className)}
    >
      <Info className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
      <div className="min-w-0 break-words">{children}</div>
    </div>
  )
}
