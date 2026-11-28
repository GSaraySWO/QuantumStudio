/** Errores tipados de los servicios mock (design 7.3, 20.1, Req 15.10, 25.5). Solo códigos y parámetros, sin texto. */
import type { ServiceError, ServiceErrorCode } from '@/types'
export { isServiceError, toServiceError } from '@/utils/serviceError'
/** Los fallos transitorios se pueden reintentar; los de validación, búsqueda o cancelación no. */
const RETRYABLE: Record<ServiceErrorCode, boolean> = {
  SIMULATED_FAILURE: true,
  NETWORK: true,
  TIMEOUT: true,
  NOT_FOUND: false,
  VALIDATION: false,
  ABORTED: false,
  UNKNOWN: true,
}
/** Crea un `ServiceError` con su código y, si los hay, parámetros crudos. La presentación resuelve el texto. */
export function createServiceError(
  code: ServiceErrorCode,
  options: { params?: ServiceError['params']; stepId?: string } = {},
): ServiceError {
  const error: ServiceError = { code, retryable: RETRYABLE[code] }
  if (options.params !== undefined) error.params = options.params
  if (options.stepId !== undefined) error.stepId = options.stepId
  return error
}
export function abortedError(): ServiceError {
  return createServiceError('ABORTED')
}
export function isAbortedError(value: unknown): boolean {
  return typeof value === 'object' && value !== null && 'code' in value && value.code === 'ABORTED'
}
/** Rechaza con `ABORTED` si la señal ya fue cancelada. */
export function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) throw abortedError()
}
