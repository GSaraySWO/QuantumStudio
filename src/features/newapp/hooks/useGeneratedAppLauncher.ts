import { useCallback, useEffect, useRef, useState } from 'react'
import { blobUrlRegistry, type BlobUrlRegistry } from '@/utils/blobUrlRegistry'
import type { GeneratedApplication } from '@/types'

export type LauncherStatus = 'idle' | 'opened' | 'blocked' | 'error'

/** Tiempo durante el cual se ignoran activaciones repetidas del botón (edge case 5, Req 17.6). */
export const OPEN_LOCK_MS = 600
const DOWNLOAD_REVOKE_MS = 1000

export interface GeneratedAppLauncher {
  status: LauncherStatus
  /** Abre la aplicación en una pestaña nueva. Debe llamarse de forma síncrona desde el manejador del clic. */
  open: () => void
  download: () => void
  /** Verdadero durante la ventana en la que se ignoran nuevas activaciones. */
  locked: boolean
}

/** Abre o descarga el HTML generado mediante una URL de Blob (design 9.3, Req 10.10 a 10.14). */
export function useGeneratedAppLauncher(
  app: GeneratedApplication | null,
  registry: BlobUrlRegistry = blobUrlRegistry,
): GeneratedAppLauncher {
  // El estado pertenece a una aplicación concreta: si cambia, vuelve a idle sin necesidad de un efecto.
  const [tracked, setTracked] = useState<{ app: GeneratedApplication | null; status: LauncherStatus }>({ app, status: 'idle' })
  const status: LauncherStatus = tracked.app === app ? tracked.status : 'idle'
  const setStatus = useCallback((next: LauncherStatus) => setTracked({ app, status: next }), [app])
  const [locked, setLocked] = useState(false)
  const lockRef = useRef(false)
  const lockTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const id = app?.id
  const html = app?.html

  // Al cambiar la aplicación o su HTML, o al desmontar, la URL vigente se revoca tras la espera.
  useEffect(() => {
    return () => {
      if (id !== undefined) registry.revokeAfter(id)
    }
  }, [id, html, registry])

  useEffect(
    () => () => {
      if (lockTimer.current !== null) clearTimeout(lockTimer.current)
    },
    [],
  )

  const open = useCallback(() => {
    if (!app || lockRef.current) return
    lockRef.current = true
    setLocked(true)
    lockTimer.current = setTimeout(() => {
      lockRef.current = false
      setLocked(false)
    }, OPEN_LOCK_MS)
    try {
      const url = registry.getOrCreateUrl(app.id, app.html)
      // Se llama en la misma pila que el clic para que el navegador no bloquee la ventana (iOS Safari).
      const opened = window.open(url, '_blank')
      if (!opened) {
        registry.revokeNow(app.id)
        setStatus('blocked')
        return
      }
      opened.opener = null
      registry.revokeAfter(app.id)
      setStatus('opened')
    } catch {
      registry.revokeNow(app.id)
      setStatus('error')
    }
  }, [app, registry, setStatus])

  const download = useCallback(() => {
    if (!app) return
    const key = `download:${app.id}`
    const url = registry.getOrCreateUrl(key, app.html)
    const link = document.createElement('a')
    link.href = url
    link.download = app.filename
    link.rel = 'noopener'
    document.body.appendChild(link)
    link.click()
    link.remove()
    registry.revokeAfter(key, DOWNLOAD_REVOKE_MS)
  }, [app, registry])

  return { status, open, download, locked }
}

