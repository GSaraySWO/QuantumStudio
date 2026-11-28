import type { ReactNode } from 'react'
import { CheckCircle2, Inbox, Loader2, TriangleAlert, type LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useT } from '@/hooks/useT'
import { cn } from '@/utils/cn'
export type StatePanelKind = 'loading' | 'empty' | 'error' | 'success'
interface StatePanelProps {
  kind: StatePanelKind
  title: string
  description?: ReactNode
  /** En `error` muestra el control "Reintentar". */
  onRetry?: () => void
  retryLabel?: string
  /** Acciones adicionales (por ejemplo "Continuar" o "Volver"). */
  actions?: ReactNode
  className?: string
}
const KIND_STYLES: Record<StatePanelKind, { icon: LucideIcon; iconClass: string; panelClass: string }> = {
  loading: { icon: Loader2, iconClass: 'text-primary', panelClass: 'bg-surface' },
  empty: { icon: Inbox, iconClass: 'text-muted-foreground', panelClass: 'bg-surface' },
  error: { icon: TriangleAlert, iconClass: 'text-destructive', panelClass: 'border-destructive/40 bg-background' },
  success: { icon: CheckCircle2, iconClass: 'text-success', panelClass: 'border-success/40 bg-success-soft' },
}
/**
 * Estado de un área asíncrona (design 13.5). `error` usa `role="alert"` (interrumpe);
 * los demás usan `role="status"` (cortés). El significado nunca depende solo del color: hay icono y texto.
 */
export function StatePanel({ kind, title, description, onRetry, retryLabel, actions, className }: StatePanelProps) {
  const t = useT()
  const { icon: Icon, iconClass, panelClass } = KIND_STYLES[kind]
  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      aria-busy={kind === 'loading' ? true : undefined}
      className={cn('flex flex-col items-center gap-3 rounded-xl border p-6 text-center md:p-8', panelClass, className)}
    >
      <Icon
        className={cn('size-8', iconClass, kind === 'loading' && 'animate-spin motion-reduce:animate-none')}
        aria-hidden="true"
      />
      <div className="space-y-1">
        <p className="text-lg font-semibold text-foreground">{title}</p>
        {description ? <p className="mx-auto max-w-prose text-muted-foreground">{description}</p> : null}
      </div>
      {(kind === 'error' && onRetry) || actions ? (
        <div className="flex flex-col gap-2 sm:flex-row">
          {kind === 'error' && onRetry ? (
            <Button type="button" onClick={onRetry}>
              {retryLabel ?? t('common.actions.retry')}
            </Button>
          ) : null}
          {actions}
        </div>
      ) : null}
    </div>
  )
}
