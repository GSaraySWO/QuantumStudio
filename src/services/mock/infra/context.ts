/** Contexto compartido por los servicios mock: configuración resuelta, azar con semilla y fallos (design 7.2). */
import type { MockServiceConfig } from '@/services/contracts'
import { delay } from './delay'
import { throwIfAborted } from './errors'
import { createFailureInjector, type FailureInjector, type FailureTarget } from './failureInjector'
import { createSeededRandom, type SeededRandom } from './seededRandom'

export const defaultMockConfig: MockServiceConfig = {
  latencyMs: { min: 400, max: 900 },
  assessmentDurationMs: 30_000,
  generationDurationMs: 38_000,
  speedFactor: 1,
  failures: [],
  seed: 1,
  now: () => new Date(),
}

export interface MockContext {
  config: MockServiceConfig
  random: SeededRandom
  injector: FailureInjector
  /** Espera la latencia configurada (con variación sembrada si es un rango). Rechaza con `ABORTED` al cancelar. */
  wait(signal?: AbortSignal): Promise<void>
  /** Duración efectiva de un trabajo: la configurada dividida por `speedFactor`, redondeada a ms. */
  jobDuration(configuredMs: number): number
  /** Rechaza con el fallo configurado para `target`, si lo hay. */
  failIfConfigured(target: FailureTarget): void
}

function normalize(partial: Partial<MockServiceConfig>): MockServiceConfig {
  const config = { ...defaultMockConfig, ...partial }
  if (!Number.isFinite(config.speedFactor) || config.speedFactor <= 0) config.speedFactor = 1
  return config
}

export function createMockContext(partial: Partial<MockServiceConfig> = {}): MockContext {
  const config = normalize(partial)
  const random = createSeededRandom(config.seed)
  const injector = createFailureInjector(config.failures)
  return {
    config,
    random,
    injector,
    async wait(signal) {
      throwIfAborted(signal)
      const { latencyMs } = config
      const ms = typeof latencyMs === 'number' ? latencyMs : random.int(latencyMs.min, latencyMs.max)
      await delay(Math.max(0, ms), signal)
    },
    jobDuration: (configuredMs) => Math.round(configuredMs / config.speedFactor),
    failIfConfigured(target) {
      const failure = injector.check(target)
      if (failure) throw failure
    },
  }
}
