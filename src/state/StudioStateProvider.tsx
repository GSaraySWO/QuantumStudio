import { createContext, useCallback, useContext, useReducer, type Dispatch, type ReactNode } from 'react'
import { useRouteHandle } from '@/hooks/useDocumentTitle'
import type { ModernizationAction, ModernizationState, NewAppAction, NewAppState, ScenarioId } from '@/types'
import { initialModernizationState, modernizationReducer } from './modernizationReducer'
import { initialNewAppState, newAppReducer } from './newAppReducer'

/** Estado en memoria (Req 16.6 a 16.8): no usa localStorage, sessionStorage ni cookies. Cada instancia es independiente. */
const ModernizationStateContext = createContext<ModernizationState | null>(null)
const ModernizationDispatchContext = createContext<Dispatch<ModernizationAction> | null>(null)
const NewAppStateContext = createContext<NewAppState | null>(null)
const NewAppDispatchContext = createContext<Dispatch<NewAppAction> | null>(null)

interface StudioStateProviderProps {
  children: ReactNode
  /** Estado inicial opcional (pruebas). */
  initialModernization?: ModernizationState
  initialNewApp?: NewAppState
}

export function StudioStateProvider({ children, initialModernization, initialNewApp }: StudioStateProviderProps) {
  const [modernization, dispatchModernization] = useReducer(
    modernizationReducer,
    initialModernization,
    (initial) => initial ?? initialModernizationState(),
  )
  const [newApp, dispatchNewApp] = useReducer(newAppReducer, initialNewApp, (initial) => initial ?? initialNewAppState())
  return (
    <ModernizationDispatchContext.Provider value={dispatchModernization}>
      <NewAppDispatchContext.Provider value={dispatchNewApp}>
        <ModernizationStateContext.Provider value={modernization}>
          <NewAppStateContext.Provider value={newApp}>{children}</NewAppStateContext.Provider>
        </ModernizationStateContext.Provider>
      </NewAppDispatchContext.Provider>
    </ModernizationDispatchContext.Provider>
  )
}

function useRequired<T>(value: T | null, hook: string): T {
  if (value === null) throw new Error(`${hook} debe usarse dentro de <StudioStateProvider>.`)
  return value
}

export const useModernizationState = (): ModernizationState =>
  useRequired(useContext(ModernizationStateContext), 'useModernizationState')
export const useModernizationDispatch = (): Dispatch<ModernizationAction> =>
  useRequired(useContext(ModernizationDispatchContext), 'useModernizationDispatch')
export const useNewAppState = (): NewAppState => useRequired(useContext(NewAppStateContext), 'useNewAppState')
export const useNewAppDispatch = (): Dispatch<NewAppAction> =>
  useRequired(useContext(NewAppDispatchContext), 'useNewAppDispatch')

/** Escenario activo, derivado de la ruta (fuente única de verdad, design 4.1). */
export function useActiveScenario(): ScenarioId | null {
  return useRouteHandle()?.scenario ?? null
}

/** Devuelve una función que reinicia el estado de un flujo. Su identidad es estable. */
export function useResetWorkflow(): (scenario: ScenarioId) => void {
  const dispatchModernization = useModernizationDispatch()
  const dispatchNewApp = useNewAppDispatch()
  return useCallback(
    (scenario: ScenarioId) => {
      if (scenario === 'modernization') dispatchModernization({ type: 'RESET' })
      else dispatchNewApp({ type: 'RESET' })
    },
    [dispatchModernization, dispatchNewApp],
  )
}

