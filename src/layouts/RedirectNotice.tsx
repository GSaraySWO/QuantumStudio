import { X } from 'lucide-react'
import { IconButton } from '@/components/common/IconButton'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useT } from '@/hooks/useT'
interface RedirectNoticeProps {
  message: string
  onDismiss: () => void
}
/** Aviso descartable que explica una redirección (Req 3.7). `role="status"`: informa sin interrumpir. */
export function RedirectNotice({ message, onDismiss }: RedirectNoticeProps) {
  const t = useT()
  return (
    <Alert role="status" className="flex items-start justify-between gap-2 border-primary/30 bg-primary-soft">
      <AlertDescription className="pt-2.5 text-foreground">{message}</AlertDescription>
      <IconButton icon={X} label={t('common.actions.dismissNotice')} onClick={onDismiss} />
    </Alert>
  )
}
