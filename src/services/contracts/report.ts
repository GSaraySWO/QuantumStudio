/** Contrato del servicio de informes (design 7.2, Req 22.2). */
import type { AssessmentResult, ReportMetadata } from '@/types'
import type { RequestOptions } from './common'

export interface ReportService {
  /**
   * Obtiene los metadatos del informe de una evaluación completada.
   * @throws ServiceError `VALIDATION` si el resultado no es válido; `SIMULATED_FAILURE`, `NETWORK`
   * o `TIMEOUT` (reintentables); `ABORTED` si se cancela; `UNKNOWN` en otro caso.
   */
  getReportMetadata(result: AssessmentResult, options?: RequestOptions): Promise<ReportMetadata>
}