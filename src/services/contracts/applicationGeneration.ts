/**
 * Contratos del servicio de generación de aplicaciones (design 7.2, Req 15.1: plantillas,
 * generación, HTML y arquitectura). Los errores rechazan la promesa con un `ServiceError`.
 */
import type {
  ApplicationSource,
  ApplicationTemplate,
  ArchitectureDefinition,
  GeneratedApplication,
  GenerationRequest,
  GenerationResult,
  GenerationStepId,
} from '@/types'
import type { JobCallbacks, RequestOptions } from './common'

/** Mock service 3 de Req 15.1: obtención de plantillas. */
export interface TemplateCatalogApi {
  /**
   * @throws ServiceError `SIMULATED_FAILURE`, `NETWORK` o `TIMEOUT` (reintentables) y `ABORTED`
   * si se cancela. `UNKNOWN` para cualquier otro fallo.
   */
  listTemplates(options?: RequestOptions): Promise<ApplicationTemplate[]>
}

/** Mock service 4 de Req 15.1: ejecución de la generación (trabajo de 10 pasos, design 5). */
export interface GenerationJobApi {
  /**
   * Emite `StepEvent` por `callbacks.onEvent` y resuelve con el resultado. `request.resumeFromStepIndex`
   * omite los pasos ya completados.
   * @throws ServiceError con `stepId` establecido cuando falla un paso (`SIMULATED_FAILURE`,
   * `NETWORK`, `TIMEOUT`); `VALIDATION` si el origen no es válido; `NOT_FOUND` si la plantilla no
   * existe; `ABORTED` si se cancela; `UNKNOWN` en otro caso.
   */
  runGeneration(
    request: GenerationRequest & { runId: number },
    callbacks: JobCallbacks<GenerationStepId>,
    options?: RequestOptions,
  ): Promise<GenerationResult>
}

/** Mock service 5: carga del demo estático de la plantilla o generación interna de HTML personalizado. */
export interface HtmlGenerationApi {
  /**
   * @throws ServiceError `VALIDATION` si el origen no es válido; `NOT_FOUND` si la plantilla no
   * existe; los errores al cargar el demo (incluido `NOT_FOUND`) admiten reintento.
   * `SIMULATED_FAILURE`, `NETWORK` o `TIMEOUT` (reintentables); `ABORTED` si se cancela;
   * `UNKNOWN` en otro caso.
   */
  generateApplication(
    source: ApplicationSource,
    options?: RequestOptions,
  ): Promise<GeneratedApplication>
}

/** Mock service 6 de Req 15.1: generación de la arquitectura. Determinista para un mismo origen. */
export interface ArchitectureGenerationApi {
  /**
   * @throws ServiceError `VALIDATION` si el origen no es válido; `NOT_FOUND` si la plantilla no
   * existe; `SIMULATED_FAILURE`, `NETWORK` o `TIMEOUT` (reintentables); `ABORTED` si se cancela;
   * `UNKNOWN` en otro caso.
   */
  generateArchitecture(
    source: ApplicationSource,
    options?: RequestOptions,
  ): Promise<ArchitectureDefinition>
}

export interface ApplicationGenerationService
  extends TemplateCatalogApi,
    GenerationJobApi,
    HtmlGenerationApi,
    ArchitectureGenerationApi {}