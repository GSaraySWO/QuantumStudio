/** Utilidades compartidas por los reducers de flujo (design 4.3). */
import type { AsyncResource, PrefixedAction, ServiceError } from '@/types'

export function idleResource<T>(): AsyncResource<T> {
  return { status: 'idle', data: null, error: null }
}

export const loadingResource = <T>(): AsyncResource<T> => ({ status: 'loading', data: null, error: null })
export const successResource = <T>(data: T): AsyncResource<T> => ({ status: 'success', data, error: null })
export const errorResource = <T>(error: ServiceError): AsyncResource<T> => ({ status: 'error', data: null, error })

/**
 * Quita el prefijo del `type` de una acción delegada (`ASSESSMENT_START` → `START`).
 * El cast es necesario porque TypeScript no puede relacionar el tipo literal con plantilla con el original.
 */
export function stripPrefix<TAction extends { type: string }, TResult extends { type: string }>(
  action: TAction,
  prefix: string,
): TResult {
  return { ...action, type: action.type.slice(prefix.length + 1) } as unknown as TResult
}

/**
 * Antepone el prefijo al `type` de una acción de simulación (`START` → `ASSESSMENT_START`).
 * El cast es necesario porque TypeScript no relaciona el literal con plantilla con la acción original.
 */
export function addPrefix<TPrefix extends string, TAction extends { type: string }>(
  prefix: TPrefix,
  action: TAction,
): PrefixedAction<TPrefix, TAction> {
  return { ...action, type: `${prefix}_${action.type}` } as unknown as PrefixedAction<TPrefix, TAction>
}
