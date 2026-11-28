/** Espera cancelable basada en `setTimeout`, por lo que los temporizadores falsos de Vitest la controlan (Req 15.5, 15.11). */
import { abortedError } from './errors'

/**
 * Resuelve tras `ms` milisegundos. Si la señal ya está cancelada rechaza sin crear temporizadores; si se
 * cancela durante la espera, limpia el temporizador y el oyente y rechaza con `ABORTED`.
 */
export function delay(ms: number, signal?: AbortSignal): Promise<void> {
  if (!Number.isFinite(ms) || ms < 0) return Promise.reject(new RangeError(`delay espera ms >= 0, recibió: ${String(ms)}`))
  if (signal?.aborted) return Promise.reject(abortedError())
  return new Promise<void>((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer)
      reject(abortedError())
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    signal?.addEventListener('abort', onAbort, { once: true })
  })
}
