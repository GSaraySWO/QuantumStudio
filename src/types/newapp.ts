/** Tipos del flujo de nueva aplicación (design 6.4, Req 7.1, 8.1, 9.2, 22.1, 22.4). */
import type { UsageProfile } from './cost'
import type { MessageKey } from '@/i18n/keys'
import type { ServiceError, SimulationStatus, StepProgress } from './common'
import type { DisplayText, MessageDescriptor } from './i18n'

/** Las ocho plantillas. */
export type TemplateId =
  | 'crm'
  | 'inventory'
  | 'employees'
  | 'expenses'
  | 'sales-dashboard'
  | 'documents'
  | 'projects'
  | 'customer-service'

export type SourceMode = 'template' | 'custom'

export type DataModel = 'relational' | 'document'

/** Rasgos que determinan la arquitectura propuesta (design 11.2). */
export interface ArchitectureTraits {
  dataModel: DataModel
  requiresAuth: boolean
  usesAi: boolean
}

export interface ApplicationTemplate {
  id: TemplateId
  /** Clave del nombre visible (`newapp.templates.<id>.name`). */
  nameKey: MessageKey
  descriptionKey: MessageKey
  /** Clave del mapa de iconos Lucide. */
  iconKey: string
  traits: ArchitectureTraits
  usageProfile: UsageProfile
}

/** Dominios de negocio. `other` habilita el campo de dominio libre. */
export type BusinessDomainId =
  | 'finance'
  | 'insurance'
  | 'health'
  | 'retail'
  | 'logistics'
  | 'manufacturing'
  | 'education'
  | 'human-resources'
  | 'professional-services'
  | 'public-sector'
  | 'telecom'
  | 'other'

/** Valores del formulario tal como se escriben, sin recortar ni validar. */
export interface CustomRequirementsDraft {
  name: string
  description: string
  /** Cadena vacía mientras no se elige un dominio. */
  domain: BusinessDomainId | ''
  domainOther: string
  objectives: string[]
  features: string[]
  userTypes: string[]
}

/** Requisitos recortados y validados. */
export interface CustomRequirements {
  name: string
  description: string
  domain: BusinessDomainId
  /** Solo cuando `domain === 'other'`. */
  domainOther?: string
  objectives: string[]
  features: string[]
  userTypes: string[]
}

export type ApplicationSource =
  | { kind: 'template'; templateId: TemplateId }
  | { kind: 'custom'; requirements: CustomRequirements }

/** Los diez pasos de la generación, en orden. */
export type GenerationStepId =
  | 'analyze-requirements'
  | 'define-architecture'
  | 'design-data'
  | 'generate-synthetic-data'
  | 'create-screens'
  | 'implement-logic'
  | 'refine-ux'
  | 'validate-functionality'
  | 'generate-application'
  | 'prepare-cloud-architecture'

export type GenerationStep = StepProgress<GenerationStepId>

/**
 * Subconjunto de `SimulationState<GenerationStepId, GenerationResult>` (design 6.4):
 * status, steps, currentStepIndex, percent, activityMessage y error.
 * Se declara de forma explícita porque `SimulationState` se define en la tarea 2.5.
 */
export interface GenerationProgress {
  status: SimulationStatus
  steps: GenerationStep[]
  /** -1 cuando la simulación no ha comenzado. */
  currentStepIndex: number
  /** Entero de 0 a 100. */
  percent: number
  activityMessage: MessageDescriptor | null
  error: ServiceError | null
}

export interface GenerationRequest {
  source: ApplicationSource
  resumeFromStepIndex?: number
}

export interface GenerationResult {
  generationId: string
  sourceKey: string
  /** Nombre de la plantilla (referencia traducible) o el escrito por la persona usuaria. */
  applicationName: DisplayText
  /** Fecha ISO 8601. */
  completedAt: string
  durationMs: number
}

export interface GeneratedApplication {
  id: string
  sourceKey: string
  sourceKind: SourceMode
  name: string
  description: string
  /** Al menos 3 nombres de vista. */
  viewNames: string[]
  /** Documento del demo verificado o HTML generado internamente; se conserva en el estado. */
  html: string
  /** URL del demo estático verificado, cuando la fuente es una plantilla. */
  demoUrl?: string
  /** Slug del nombre más ".html". */
  filename: string
  sizeBytes: number
  generatorVersion: string
}
