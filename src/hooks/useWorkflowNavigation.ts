import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '@/app/routes'
import type { ScenarioId } from '@/types'

/** Estado de navegación con el que el selector reinicia un flujo (design 3.3, D15). */
export interface ResetNavigationState {
  reset: ScenarioId
}

export function readResetRequest(state: unknown): ScenarioId | null {
  if (typeof state !== 'object' || state === null || !('reset' in state)) return null
  return state.reset === 'modernization' || state.reset === 'new-app' ? state.reset : null
}

/** Navegación de salida de un flujo. Con `reset`, el selector reinicia el estado del flujo al montarse. */
export function useWorkflowNavigation(scenario: ScenarioId) {
  const navigate = useNavigate()
  const returnToSelector = useCallback(
    ({ reset = false }: { reset?: boolean } = {}) => {
      const state: ResetNavigationState | undefined = reset ? { reset: scenario } : undefined
      void navigate(ROUTES.home, state ? { state } : undefined)
    },
    [navigate, scenario],
  )
  return { returnToSelector }
}
