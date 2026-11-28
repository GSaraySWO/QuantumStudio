/** Contenedor de servicios y configuración de los mocks (design 7.2, Req 1.9, 15.7 y 22.2). */
import type { AssessmentStepId, GenerationStepId } from '@/types'
import type { ApplicationGenerationService } from './applicationGeneration'
import type { CostEstimationService } from './cost'
import type { ModernizationService } from './modernization'
import type { ReportService } from './report'

/** Único punto de acceso de la UI a los servicios, mediante `useServices()`. */
export interface Services {
  modernization: ModernizationService
  applicationGeneration: ApplicationGenerationService
  report: ReportService
  costEstimation: CostEstimationService
}

/** Regla de fallo inyectable (Req 15.4). `stepId` aplica solo a los destinos `assessment` y `generation`. */
export interface FailureRule {
  target:
    | 'catalog'
    | 'templates'
    | 'assessment'
    | 'generation'
    | 'html'
    | 'architecture'
    | 'report'
    | 'cost'
  stepId?: AssessmentStepId | GenerationStepId
  /** `once` falla una vez y luego tiene éxito; `always` falla siempre. */
  mode: 'once' | 'always'
}

/** Configuración de las implementaciones mock (Req 15.3, 15.4, 15.9 y 15.11). */
export interface MockServiceConfig {
  /** Latencia fija o rango en ms (por defecto 400 a 900). `0` se permite en pruebas. */
  latencyMs: number | { min: number; max: number }
  /** Por defecto 30000. */
  assessmentDurationMs: number
  /** Por defecto 38000. */
  generationDurationMs: number
  /** Por defecto 1; `2` reduce las duraciones a la mitad. */
  speedFactor: number
  /** Por defecto `[]`. */
  failures: FailureRule[]
  /** Por defecto 1. Siembra la variación y los identificadores. */
  seed: number
  /** Reloj inyectable. */
  now: () => Date
}