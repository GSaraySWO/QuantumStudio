import type { ServiceError } from '@/types'

/** Verifica la forma mínima de un `ServiceError` en un valor desconocido capturado en `catch`. */
export function isServiceError(value: unknown): value is ServiceError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'code' in value &&
    typeof value.code === 'string' &&
    'retryable' in value &&
    typeof value.retryable === 'boolean'
  )
}

/** Normaliza cualquier rechazo a un `ServiceError`. Un valor desconocido se informa como `UNKNOWN`. */
export function toServiceError(value: unknown): ServiceError {
  if (isServiceError(value)) return value
  return { code: 'UNKNOWN', retryable: true }
}
