/** Resolución de claves de error (design 20.2). Los códigos desconocidos usan `errors.generic`. */
import type { MessageParams } from '@/types/i18n'

/** Error de servicio o problema de validación: ambos se identifican por un código estable. */
export interface CodedError {
  code: string
  params?: MessageParams
  /** Presente solo en los problemas de validación. */
  field?: string
}

export const GENERIC_ERROR_KEY = 'errors.generic'

/** Clave de diccionario de un error: `errors.validation.<code>` si tiene `field`, si no `errors.service.<code>`. */
export function errorKeyFor(error: CodedError): string {
  return `errors.${'field' in error && error.field !== undefined ? 'validation' : 'service'}.${error.code}`
}
