import { useT } from '@/hooks/useT'
import { cn } from '@/utils/cn'
interface CharCounterProps {
  current: number
  max: number
  className?: string
}
/** Contador de caracteres. `role="status"` lo anuncia de forma cortés; al exceder el límite añade texto, no solo color. */
export function CharCounter({ current, max, className }: CharCounterProps) {
  const t = useT()
  const over = current - max
  return (
    <p role="status" className={cn('text-right text-sm', over > 0 ? 'font-medium text-destructive' : 'text-muted-foreground', className)}>
      {t('common.form.charCounter', { current, count: max })}
      {over > 0 ? `. ${t('common.form.charCounterOver', { count: over })}` : ''}
    </p>
  )
}
