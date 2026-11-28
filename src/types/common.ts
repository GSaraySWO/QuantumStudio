/** Tipos compartidos (design 6.1, Req 1.8, 22.1, 22.3). Sin dependencias de React ni de servicios. */

/** Identificadores de los dos escenarios independientes. */
export type ScenarioId = 'modernization' | 'new-app'

/** Estado de un paso de una simulación. */
export type StepStatus = 'pending' | 'in-progress' | 'completed' | 'failed'

/** Progreso de un paso. `TStepId` es la unión literal de ids del flujo (evaluación o generación). */
export interface StepProgress<TStepId extends string> {
  id: TStepId
  /** Posición del paso dentro de la lista, desde 0. */
  index: number
  status: StepStatus
}

/** Códigos de error que puede devolver cualquier servicio. */
export type ServiceErrorCode =
  | 'SIMULATED_FAILURE'
  | 'NETWORK'
  | 'TIMEOUT'
  | 'NOT_FOUND'
  | 'VALIDATION'
  | 'ABORTED'
  | 'UNKNOWN'

/**
 * Error tipado con el que se rechazan las promesas de los servicios. No contiene texto: la capa de presentación
 * lo resuelve con 	.error(error) en el idioma activo (design 20.1, Req 25.5).
 */
export interface ServiceError {
  code: ServiceErrorCode
  /** Parámetros crudos del mensaje, si el código los necesita. */
  params?: Readonly<Record<string, string | number>>
  retryable: boolean
  /** Se establece cuando el error corresponde a un paso de un trabajo. */
  stepId?: string
}
/**
 * Estado de una simulación (design 4.2). Se define aquí porque `AssessmentProgress` (design 6.2)
 * lo necesita antes de la tarea 2.5, que define `SimulationState`.
 */
export type SimulationStatus = 'idle' | 'running' | 'completed' | 'failed'
