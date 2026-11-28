import { useEffect } from 'react'
import { useT } from '@/hooks/useT'
import { useMatches } from 'react-router-dom'
import type { RouteHandle } from '@/app/routes'

function isRouteHandle(value: unknown): value is RouteHandle {
  return typeof value === 'object' && value !== null && 'titleKey' in value
}

/** Devuelve el `handle` de la ruta más profunda que lo define. */
export function useRouteHandle(): RouteHandle | undefined {
  const matches = useMatches()
  for (let i = matches.length - 1; i >= 0; i--) {
    const handle = matches[i]?.handle
    if (isRouteHandle(handle)) return handle
  }
  return undefined
}

/**
 * Actualiza `document.title` según el `handle` de la ruta activa (Req 18.7, 24.15). Se vuelve a ejecutar cuando
 * cambia el traductor, de modo que el título cambia de idioma sin cambiar de ruta. El nombre del producto no se traduce.
 */
export function useDocumentTitle(): void {
  const t = useT()
  const handle = useRouteHandle()
  const titleKey = handle?.titleKey
  useEffect(() => {
    const brand = t('common.brand.studio')
    document.title = titleKey ? t('shell.documentTitle', { title: t(titleKey), brand }) : brand
  }, [t, titleKey])
}
