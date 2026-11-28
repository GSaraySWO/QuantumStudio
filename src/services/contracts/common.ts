/**
 * Tipos compartidos por los contratos de servicio (design 5.1 y 7.2, Req 15.5 y 22.2).
 * Sin dependencias de React ni de implementaciones mock.
 */
import type { MessageDescriptor, ServiceError } from '@/types'

/**
 * Opciones de cualquier llamada a un servicio (design 7.1).
 *
 * Cancelación (Req 15.5): si `signal` ya está abortada al llamar, o se aborta durante la llamada,
 * la promesa se rechaza con un `ServiceError` de código `ABORTED` y la implementación libera sus
 * recursos (temporizadores, conexiones). La UI ignora ese error.
 */
export interface RequestOptions {
  signal?: AbortSignal
}

/**
 * Evento de progreso de un trabajo asíncrono (design 5.1). `runId` permite descartar eventos
 * de ejecuciones obsoletas; `percent` es un entero de 0 a 100. Cada evento corresponde a la acción
 * `STEP_STARTED`, `ACTIVITY`, `STEP_COMPLETED` o `STEP_FAILED` de `SimulationAction` (mismos campos
 * más `stepIndex`, que el hook descarta al despachar).
 */
export type StepEvent<TStepId extends string> =
  | {
      type: 'step-started'
      runId: number
      stepId: TStepId
      stepIndex: number
      activityMessage: MessageDescriptor
      percent: number
    }
  | { type: 'activity'; runId: number; stepId: TStepId; activityMessage: MessageDescriptor; percent: number }
  | { type: 'step-completed'; runId: number; stepId: TStepId; stepIndex: number; percent: number }
  | { type: 'step-failed'; runId: number; stepId: TStepId; stepIndex: number; error: ServiceError }

/** Callbacks de un trabajo. Un backend real puede mapear polling o streaming a estos eventos. */
export interface JobCallbacks<TStepId extends string> {
  onEvent: (event: StepEvent<TStepId>) => void
}