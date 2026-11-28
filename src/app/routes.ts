import type { MessageKey } from '@/i18n/keys'
import type { ScenarioId } from '@/types'

/** Rutas de la aplicación (design 3.1). Única fuente de verdad para paths. */
export const ROUTES = {
  home: '/',
  modernization: {
    applications: '/modernizacion/aplicaciones',
    assessment: '/modernizacion/evaluacion',
    report: '/modernizacion/informe',
  },
  newApp: {
    source: '/nueva-app/origen',
    generation: '/nueva-app/generacion',
    result: '/nueva-app/resultado',
  },
} as const

/** Primera pantalla de cada escenario. */
export const SCENARIO_ENTRY: Record<ScenarioId, string> = {
  modernization: ROUTES.modernization.applications,
  'new-app': ROUTES.newApp.source,
}

/** Metadatos que cada ruta expone mediante `handle` (design 3.4). */
export interface RouteHandle {
  /** Clave del título; el texto se resuelve al renderizar (design 24.2). */
  titleKey: MessageKey
  scenario?: ScenarioId
  /** Índice 0 a 2 dentro del flujo. */
  stepIndex?: number
}
