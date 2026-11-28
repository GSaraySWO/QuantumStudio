import { createMockServices } from '@/services/registry'
import type { MockServiceConfig } from '@/services/contracts'

/** Servicios mock rápidos para pruebas con temporizadores reales: sin latencia y simulaciones de ~1 s. */
export function fastServices(overrides: Partial<MockServiceConfig> = {}) {
  return createMockServices({ latencyMs: 0, assessmentDurationMs: 800, generationDurationMs: 1000, ...overrides })
}
