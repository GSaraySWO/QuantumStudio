/** Contrato del servicio de estimación de costos (design 7.2, Req 15.1 mock service 7). */
import type { ArchitectureDefinition, CostComparison } from '@/types'
import type { RequestOptions } from './common'

export interface CostEstimationService {
  /**
   * Estima el costo mensual por región para una arquitectura. Determinista para una misma entrada.
   * @throws ServiceError `VALIDATION` si la arquitectura no es válida; `SIMULATED_FAILURE`,
   * `NETWORK` o `TIMEOUT` (reintentables); `ABORTED` si se cancela; `UNKNOWN` en otro caso.
   */
  estimateRegionalCosts(
    architecture: ArchitectureDefinition,
    options?: RequestOptions,
  ): Promise<CostComparison>
}