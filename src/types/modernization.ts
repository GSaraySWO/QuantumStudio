/** Tipos del flujo de modernización (design 6.2, Req 4.1 a 4.5, 5.2, 6.1, 6.3, 22.1, 22.4). */
import type { MessageKey } from '@/i18n/keys'
import type { ServiceError, SimulationStatus, StepProgress } from './common'
import type { DisplayText, MessageDescriptor } from './i18n'

/** Las seis pilas tecnológicas del catálogo. Sus nombres técnicos no se traducen (A23). */
export type LegacyTechnology =
  | 'cobol-zos'
  | 'java8-spring'
  | 'oracle-forms'
  | 'vb6-sqlserver'
  | 'dotnet35'
  | 'php5-mysql'

/** Baja, Media, Alta, Muy alta. */
export type Complexity = 'low' | 'medium' | 'high' | 'very-high'

/** Baja, Media, Alta, Misión crítica. */
export type BusinessCriticality = 'low' | 'medium' | 'high' | 'mission-critical'

export interface LegacyApplication {
  id: string
  /** Clave del nombre visible (`modernization.catalog.apps.<id>.name`). */
  nameKey: MessageKey
  /** Clave de la descripción visible. */
  descriptionKey: MessageKey
  technology: LegacyTechnology
  /** Por ejemplo "4.2". */
  version: string
  /** Años desde el primer lanzamiento a producción. */
  ageYears: number
  complexity: Complexity
  criticality: BusinessCriticality
}

export interface CatalogFilters {
  /** Texto tal como lo escribe la persona; se recorta y pasa a minúsculas al aplicarlo. */
  search: string
  technology: LegacyTechnology | null
  complexity: Complexity | null
  criticality: BusinessCriticality | null
}

/** Los ocho pasos de la evaluación, en orden. */
export type AssessmentStepId =
  | 'read-source-code'
  | 'read-documentation'
  | 'understand-architecture'
  | 'evaluate-dependencies'
  | 'evaluate-rules'
  | 'identify-technical-debt'
  | 'generate-recommendations'
  | 'generate-report'

export type AssessmentStep = StepProgress<AssessmentStepId>

/**
 * Subconjunto de `SimulationState<AssessmentStepId, AssessmentResult>` (design 6.2):
 * status, steps, currentStepIndex, percent, activityMessage y error.
 * Se declara de forma explícita porque `SimulationState` se define en la tarea 2.5.
 */
export interface AssessmentProgress {
  status: SimulationStatus
  steps: AssessmentStep[]
  /** -1 cuando la simulación no ha comenzado. */
  currentStepIndex: number
  /** Entero de 0 a 100. */
  percent: number
  activityMessage: MessageDescriptor | null
  error: ServiceError | null
}

/** Motores de evaluación. Extensible. */
export type ReportEngineId = 'simulated'
/** Extensible (A8). */
export type AssessmentStatus = 'completed'

export interface AssessmentRequest {
  application: LegacyApplication
  resumeFromStepIndex?: number
}

export interface AssessmentResult {
  assessmentId: string
  applicationId: string
  /** Nombre de la aplicación: una referencia traducible para el catálogo. */
  applicationName: DisplayText
  status: AssessmentStatus
  /** Fecha ISO 8601. */
  startedAt: string
  /** Fecha ISO 8601. */
  completedAt: string
  durationMs: number
}

export interface ReportMetadata {
  reportId: string
  assessmentId: string
  applicationName: DisplayText
  status: AssessmentStatus
  /** Fecha ISO 8601. */
  generatedAt: string
  durationMs: number
  /** Motor que produjo el informe; su etiqueta es `modernization.report.engine.<id>`. */
  engine: ReportEngineId
  isSimulated: true
}
