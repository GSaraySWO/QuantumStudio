/**
 * Único punto de registro de las implementaciones de servicios (Req 15.7, design 7.1). Es el único módulo
 * que importa implementaciones mock; sustituirlo por servicios reales no exige cambios en la UI.
 * `main.tsx` lo llama una sola vez (fase 11).
 */
import type { MockServiceConfig, Services } from '@/services/contracts'
import { createMockContext } from './mock/infra/context'
import { createMockApplicationGenerationService } from './mock/mockApplicationGenerationService'
import { createMockCostEstimationService } from './mock/mockCostEstimationService'
import { createMockModernizationService } from './mock/mockModernizationService'
import { createMockReportService } from './mock/mockReportService'

export function createMockServices(config: Partial<MockServiceConfig> = {}): Services {
  const ctx = createMockContext(config)
  return {
    modernization: createMockModernizationService(ctx),
    applicationGeneration: createMockApplicationGenerationService(ctx),
    report: createMockReportService(ctx),
    costEstimation: createMockCostEstimationService(ctx),
  }
}
