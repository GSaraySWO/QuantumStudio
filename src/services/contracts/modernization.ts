/**
 * Contratos del servicio de modernización (design 7.2, Req 15.1: catálogo heredado y evaluación).
 * Todos los errores se informan rechazando la promesa con un `ServiceError` (Req 15.10).
 */
import type {
  AssessmentRequest,
  AssessmentResult,
  AssessmentStepId,
  LegacyApplication,
} from '@/types'
import type { JobCallbacks, RequestOptions } from './common'

/** Mock service 1 de Req 15.1: obtención del catálogo heredado. */
export interface LegacyCatalogApi {
  /**
   * Lista el catálogo completo; el filtrado se hace en el cliente (design D14).
   * @throws ServiceError `SIMULATED_FAILURE`, `NETWORK` o `TIMEOUT` (reintentables) y `ABORTED`
   * si se cancela. `UNKNOWN` para cualquier otro fallo.
   */
  listLegacyApplications(options?: RequestOptions): Promise<LegacyApplication[]>
}

/** Mock service 2 de Req 15.1: ejecución de la evaluación. */
export interface AssessmentApi {
  /**
   * Ejecuta la evaluación de 8 pasos, emitiendo `StepEvent` por `callbacks.onEvent`, y resuelve
   * con el resultado. `request.resumeFromStepIndex` omite los pasos ya completados.
   * @throws ServiceError con `stepId` establecido cuando falla un paso (`SIMULATED_FAILURE`,
   * `NETWORK`, `TIMEOUT`); `VALIDATION` si la solicitud no es válida; `ABORTED` si se cancela
   * (no emite `step-failed`); `UNKNOWN` en otro caso.
   */
  runAssessment(
    request: AssessmentRequest & { runId: number },
    callbacks: JobCallbacks<AssessmentStepId>,
    options?: RequestOptions,
  ): Promise<AssessmentResult>
}

export interface ModernizationService extends LegacyCatalogApi, AssessmentApi {}