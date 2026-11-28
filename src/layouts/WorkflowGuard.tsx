import { Navigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import type { MessageKey } from '@/i18n/keys'
import { isMessageKey } from '@/i18n/catalogKeys'

interface WorkflowGuardProps {
  /** Condición que debe cumplirse para mostrar la pantalla. */
  allowed: boolean
  /** Primera pantalla del flujo (design 3.1). */
  redirectTo: string
  /** Clave del mensaje que explica la redirección (Req 3.7). El texto se resuelve al mostrarlo. */
  reason: MessageKey
  children: ReactNode
}

/** Redirige al inicio del flujo cuando falta el estado que la pantalla necesita (recarga, acceso directo). */
export function WorkflowGuard({ allowed, redirectTo, reason, children }: WorkflowGuardProps) {
  if (!allowed) return <Navigate to={redirectTo} replace state={{ redirectReason: reason }} />
  return <>{children}</>
}

/** Lee el motivo de redirección que dejó `WorkflowGuard` en el estado del router. */
export function readRedirectReason(state: unknown): MessageKey | undefined {
  if (typeof state === 'object' && state !== null && 'redirectReason' in state && isMessageKey(state.redirectReason)) {
    return state.redirectReason
  }
  return undefined
}
