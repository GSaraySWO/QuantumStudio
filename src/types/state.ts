/**
 * Tipos de estado y acciones de los reducers (design 4.2, 4.3 y 6.7, Req 16.1, 22.1).
 * Sin dependencias de React ni de servicios.
 */
import type { ArchitectureDefinition, CostComparison } from './cost'
import type { ServiceError, SimulationStatus, StepProgress } from './common'
import type { MessageDescriptor } from './i18n'
import type {
  AssessmentResult,
  AssessmentStepId,
  CatalogFilters,
  LegacyApplication,
  ReportMetadata,
} from './modernization'
import type {
  ApplicationSource,
  CustomRequirementsDraft,
  GeneratedApplication,
  GenerationResult,
  GenerationStepId,
  SourceMode,
  TemplateId,
} from './newapp'

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error'

export interface AsyncResource<T> {
  status: AsyncStatus
  data: T | null
  error: ServiceError | null
}

export interface SimulationState<TStepId extends string, TResult> {
  /** Se incrementa en cada START/RETRY; los eventos obsoletos se ignoran. */
  runId: number
  status: SimulationStatus
  /** Todos los pasos, en orden. */
  steps: StepProgress<TStepId>[]
  /** -1 cuando está inactiva. */
  currentStepIndex: number
  /** Entero de 0 a 100. */
  percent: number
  /** Descriptor del mensaje de actividad; nunca texto resuelto (Req 25.6). */
  activityMessage: MessageDescriptor | null
  /** Se establece cuando `status === 'failed'`. */
  error: ServiceError | null
  /** Se establece cuando `status === 'completed'`. */
  result: TResult | null
}

export interface ModernizationState {
  filters: CatalogFilters
  selectedApplication: LegacyApplication | null
  assessment: SimulationState<AssessmentStepId, AssessmentResult>
  report: AsyncResource<ReportMetadata>
}

export interface NewAppState {
  mode: SourceMode
  selectedTemplateId: TemplateId | null
  customDraft: CustomRequirementsDraft
  source: ApplicationSource | null
  generation: SimulationState<GenerationStepId, GenerationResult>
  artifacts: {
    application: AsyncResource<GeneratedApplication>
    architecture: AsyncResource<ArchitectureDefinition>
    costComparison: AsyncResource<CostComparison>
  }
}

/** Design 6.7 (Req 22.1). */
export interface WorkflowState {
  modernization: ModernizationState
  newApp: NewAppState
}

/* ------------------------------------------------------------------ */
/* Acciones (design 4.3)                                               */
/* ------------------------------------------------------------------ */

/** Acciones de `simulationReducer`, genérico y compartido por ambos flujos. */
export type SimulationAction<TStepId extends string, TResult> =
  | { type: 'START'; runId: number; stepIds: TStepId[] }
  | {
      type: 'STEP_STARTED'
      runId: number
      stepId: TStepId
      activityMessage: MessageDescriptor
      percent: number
    }
  | {
      type: 'ACTIVITY'
      runId: number
      stepId: TStepId
      activityMessage: MessageDescriptor
      percent: number
    }
  | { type: 'STEP_COMPLETED'; runId: number; stepId: TStepId; percent: number }
  | { type: 'STEP_FAILED'; runId: number; stepId: TStepId; error: ServiceError }
  | { type: 'COMPLETE'; runId: number; result: TResult }
  | { type: 'RETRY'; runId: number }
  | { type: 'CANCEL' }
  | { type: 'RESET' }

type Simplify<T> = { [K in keyof T]: T[K] }

/** Antepone `P_` al `type` de cada acción (acciones delegadas `ASSESSMENT_*`, `GENERATION_*`). */
export type PrefixedAction<P extends string, A extends { type: string }> = A extends {
  type: infer T extends string
}
  ? Simplify<Omit<A, 'type'> & { type: `${P}_${T}` }>
  : never

/**
 * Acciones de recursos asíncronos (`REPORT_*`, `ARTIFACT_*`).
 * Supuesto: el design solo dice "async resource actions"; se modelan como el ciclo de
 * `AsyncStatus`: iniciar, éxito, fallo y reinicio.
 */
export type AsyncResourceAction<P extends string, T> =
  | { type: `${P}_STARTED` }
  | { type: `${P}_SUCCEEDED`; data: T }
  | { type: `${P}_FAILED`; error: ServiceError }
  | { type: `${P}_RESET` }

export type AssessmentAction = PrefixedAction<
  'ASSESSMENT',
  SimulationAction<AssessmentStepId, AssessmentResult>
>

export type GenerationAction = PrefixedAction<
  'GENERATION',
  SimulationAction<GenerationStepId, GenerationResult>
>

export type ReportAction = AsyncResourceAction<'REPORT', ReportMetadata>

export type ModernizationAction =
  | { type: 'RESET' }
  | { type: 'SET_FILTERS'; filters: Partial<CatalogFilters> }
  | { type: 'CLEAR_FILTERS' }
  | { type: 'SELECT_APPLICATION'; application: LegacyApplication }
  | ReportAction
  | AssessmentAction

/** Claves de `NewAppState['artifacts']`. */
export type ArtifactKey = keyof NewAppState['artifacts']

/** Acciones `ARTIFACT_*`, discriminadas por `type` y por la clave del artefacto. */
export type ArtifactAction = {
  [K in ArtifactKey]:
    | { type: 'ARTIFACT_STARTED'; artifact: K }
    | {
        type: 'ARTIFACT_SUCCEEDED'
        artifact: K
        data: NonNullable<NewAppState['artifacts'][K]['data']>
      }
    | { type: 'ARTIFACT_FAILED'; artifact: K; error: ServiceError }
    | { type: 'ARTIFACT_RESET'; artifact: K }
}[ArtifactKey]

export type NewAppAction =
  | { type: 'RESET' }
  | { type: 'SET_MODE'; mode: SourceMode }
  | { type: 'SELECT_TEMPLATE'; templateId: TemplateId }
  | { type: 'UPDATE_DRAFT'; draft: Partial<CustomRequirementsDraft> }
  | { type: 'CONFIRM_SOURCE'; source: ApplicationSource }
  | ArtifactAction
  | GenerationAction

