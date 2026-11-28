import { useLayoutEffect, useRef, type ReactNode } from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { buttonVariants } from '@/components/ui/button'
import { useT } from '@/hooks/useT'
import { cn } from '@/utils/cn'
interface ConfirmDialogProps {
  open: boolean
  /** Se llama con `false` al cancelar, al pulsar Escape o tras confirmar. */
  onOpenChange: (open: boolean) => void
  title: string
  description: ReactNode
  onConfirm: () => void
  confirmLabel?: string
  cancelLabel?: string
  /** Estilo destructivo para la acción de confirmación. */
  destructive?: boolean
}
/**
 * Diálogo de confirmación (Radix AlertDialog): atrapa el foco, Escape lo cierra y el foco vuelve
 * al elemento que lo abrió. El foco inicial está en la acción segura (cancelar).
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
  confirmLabel,
  cancelLabel,
  destructive = false,
}: ConfirmDialogProps) {
  const t = useT()
  const returnFocusRef = useRef<HTMLElement | null>(null)
  // Radix devuelve el foco solo a su Trigger; este diálogo es controlado y sin Trigger, así que recordamos el elemento activo al abrir.
  useLayoutEffect(() => {
    if (open && document.activeElement instanceof HTMLElement) returnFocusRef.current = document.activeElement
  }, [open])
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          returnFocusRef.current?.focus()
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="min-h-11 md:min-h-10">{cancelLabel ?? t('common.actions.cancel')}</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className={cn('min-h-11 md:min-h-10', destructive && buttonVariants({ variant: 'destructive' }))}
          >
            {confirmLabel ?? t('common.actions.confirm')}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
