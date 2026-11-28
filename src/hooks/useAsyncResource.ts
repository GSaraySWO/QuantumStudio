import { useEffect, useState } from 'react'
import type { RequestOptions } from '@/services/contracts'
import type { AsyncResource, ServiceError } from '@/types'
import { toServiceError } from '@/utils/serviceError'
export interface UseAsyncResourceResult<T> extends AsyncResource<T> {
  /** Vuelve a ejecutar la carga (reintento). Muestra `loading` de nuevo. */
  reload: () => void
}
interface Settled<T> {
  load: unknown
  attempt: number
  status: 'success' | 'error'
  data: T | null
  error: ServiceError | null
}
/**
 * Carga un recurso asíncrono con estados `loading`, `success` y `error` (design 13.6).
 * - `load` debe ser estable (`useCallback`); cuando cambia, el recurso vuelve a `loading` y se recarga.
 * - Cancela la solicitud en curso al desmontar, al recargar o al cambiar `load`.
 * - Ignora los rechazos con código `ABORTED` (la UI no los muestra).
 */
export function useAsyncResource<T>(load: (options: RequestOptions) => Promise<T>): UseAsyncResourceResult<T> {
  const [attempt, setAttempt] = useState(0)
  const [settled, setSettled] = useState<Settled<T> | null>(null)
  useEffect(() => {
    const controller = new AbortController()
    load({ signal: controller.signal }).then(
      (data) => {
        if (controller.signal.aborted) return
        setSettled({ load, attempt, status: 'success', data, error: null })
      },
      (reason: unknown) => {
        const error = toServiceError(reason)
        if (controller.signal.aborted || error.code === 'ABORTED') return
        setSettled({ load, attempt, status: 'error', data: null, error })
      },
    )
    return () => controller.abort()
  }, [load, attempt])
  // El resultado solo es válido para la combinación `load` + intento actual; en otro caso se está cargando.
  const current = settled && settled.load === load && settled.attempt === attempt ? settled : null
  return {
    status: current ? current.status : 'loading',
    data: current ? current.data : null,
    error: current ? current.error : null,
    reload: () => setAttempt((n) => n + 1),
  }
}
