import type { ReactNode } from 'react'
import { useT } from '@/hooks/useT'
import { cn } from '@/utils/cn'
import { LanguageSelector } from './LanguageSelector'

interface PreferenceControlsProps {
  /** `header`: en línea en el encabezado (desde 1024 px). `sheet`: grupo "Preferencias" del menú móvil o de una superficie. */
  variant: 'header' | 'sheet'
  className?: string
  /** Selector de tema (fase 28), en el mismo contenedor. */
  children?: ReactNode
}

/**
 * Agrupa los selectores de preferencias (design 23.7). Usa ajuste de línea y `min-w-0` para no crear
 * desplazamiento horizontal ni solaparse con otros controles del encabezado (Req 23.17, 24.19).
 */
export function PreferenceControls({ variant, className, children }: PreferenceControlsProps) {
  const t = useT()
  if (variant === 'header') {
    return (
      <div role="group" aria-label={t('shell.preferences.title')} className={cn('flex min-w-0 flex-wrap items-center gap-2', className)}>
        <LanguageSelector tone="header" />
        {children}
      </div>
    )
  }
  return (
    <section aria-labelledby="preferences-title" className={cn('min-w-0 space-y-3', className)}>
      <h2 id="preferences-title" className="text-sm font-semibold text-foreground">
        {t('shell.preferences.title')}
      </h2>
      <div className="flex min-w-0 flex-col gap-3">
        <LanguageSelector tone="surface" />
        {children}
      </div>
    </section>
  )
}
