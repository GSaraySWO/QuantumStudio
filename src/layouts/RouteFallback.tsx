import { Loader2 } from 'lucide-react'
import { useT } from '@/hooks/useT'

/** Se muestra mientras el router resuelve la ruta inicial (carga perezosa). */
export function RouteFallback() {
  const t = useT()
  return (
    <div role="status" className="flex min-h-screen items-center justify-center gap-2 text-muted-foreground">
      <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
      <span>{t('common.loading')}</span>
    </div>
  )
}
