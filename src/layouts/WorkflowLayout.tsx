import { useState, type ReactNode } from 'react'
import { Home } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useT } from '@/hooks/useT'
import type { MessageKey } from '@/i18n/keys'
import { RedirectNotice } from './RedirectNotice'
import { StepIndicator } from './StepIndicator'
interface WorkflowLayoutProps {
  /** Índice del paso actual, desde 0. */
  currentStep: number
  /** Claves de los nombres de los pasos del flujo, en orden. */
  stepLabelKeys: readonly MessageKey[]
  /** Acción "Inicio". La confirmación de salida y el reinicio los resuelve quien usa el layout. */
  onReturnHome: () => void
  /** Si existe, se muestra un aviso descartable de redirección (clave del motivo, design 20.1). */
  redirectMessage?: MessageKey
  children: ReactNode
}
/** Contenedor de las pantallas de un flujo: indicador de paso, acción de inicio y aviso de redirección. Debe renderizarse dentro de `main`. */
export function WorkflowLayout({ currentStep, stepLabelKeys, onReturnHome, redirectMessage, children }: WorkflowLayoutProps) {
  const t = useT()
  const [dismissed, setDismissed] = useState<MessageKey | null>(null)
  const showNotice = redirectMessage !== undefined && redirectMessage !== dismissed
  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <StepIndicator current={currentStep} labelKeys={stepLabelKeys} />
        <Button type="button" variant="outline" onClick={onReturnHome}>
          <Home aria-hidden="true" />
          {t('shell.nav.backToStart')}
        </Button>
      </div>
      {showNotice ? <RedirectNotice message={t(redirectMessage)} onDismiss={() => setDismissed(redirectMessage)} /> : null}
      {children}
    </div>
  )
}
