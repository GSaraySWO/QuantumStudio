import { useBlocker } from 'react-router-dom'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { useT } from '@/hooks/useT'

interface LeaveGuardProps {
  /** Verdadero mientras hay una simulación en ejecución. */
  when: boolean
}

/**
 * Pide confirmación antes de salir de una pantalla con una simulación en curso (Req 3.4, 3.9).
 * Cubre enlaces, el menú y los botones atrás y adelante del navegador. Al confirmar, la pantalla se desmonta y el
 * ejecutor cancela el trabajo.
 */
export function LeaveGuard({ when }: LeaveGuardProps) {
  const blocker = useBlocker(when)
  const t = useT()
  return (
    <ConfirmDialog
      open={blocker.state === 'blocked'}
      onOpenChange={(open) => {
        if (!open && blocker.state === 'blocked') blocker.reset()
      }}
      title={t('workflow.leave.title')}
      description={t('workflow.leave.description')}
      confirmLabel={t('workflow.leave.confirm')}
      cancelLabel={t('workflow.leave.stay')}
      onConfirm={() => {
        if (blocker.state === 'blocked') blocker.proceed()
      }}
      destructive
    />
  )
}
