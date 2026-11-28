import { useT } from '@/hooks/useT'
import type { MessageDescriptor } from '@/types'
import { cn } from '@/utils/cn'
interface ActivityMessageProps {
  /** Descriptor del mensaje; se resuelve en el idioma activo en cada render (design 20.3). */
  message: MessageDescriptor | null
  className?: string
}
/**
 * Mensaje de actividad actual. La región viva siempre está en el DOM (una región insertada con su contenido
 * no se anuncia) y es cortés para no interrumpir.
 */
export function ActivityMessage({ message, className }: ActivityMessageProps) {
  const t = useT()
  return (
    <p
      role="status"
      aria-live="polite"
      aria-label={t('workflow.simulation.activityLabel')}
      className={cn('min-h-6 text-sm text-muted-foreground', className)}
    >
      {message ? t.message(message) : null}
    </p>
  )
}
