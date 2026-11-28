/** Servicio mock de estimación de costos (Req 12.1, 15; design 7.2). Usa el cálculo de dominio de la fase 8. */
import { calculateCostComparison } from '@/domain/cost'
import type { CostEstimationService } from '@/services/contracts'
import type { MockContext } from './infra/context'
import { createServiceError, throwIfAborted, toServiceError } from './infra/errors'

export function createMockCostEstimationService(ctx: MockContext): CostEstimationService {
  return {
    async estimateRegionalCosts(architecture, options) {
      try {
        throwIfAborted(options?.signal)
        await ctx.wait(options?.signal)
        ctx.failIfConfigured('cost')
        if (!architecture || typeof architecture.id !== 'string' || !Array.isArray(architecture.services) || !architecture.usageProfile) {
          throw createServiceError('VALIDATION')
        }
        try {
          return calculateCostComparison(architecture)
        } catch (error) {
          // Entradas o precios inválidos (`RangeError`) se informan como VALIDATION; el dominio no se filtra a la UI.
          if (error instanceof RangeError) throw createServiceError('VALIDATION')
          throw error
        }
      } catch (error) {
        throw toServiceError(error)
      }
    },
  }
}
