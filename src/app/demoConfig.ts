/**
 * Configuración de demostración leída de la URL (Req 15.4, 15.7, design D10):
 *  - `?fallo=evaluacion:5` o `?fallo=generacion:10`: falla una vez el paso indicado (numerado desde 1) y
 *    tiene éxito al reintentar. Con el sufijo `:siempre` falla en cada intento.
 *  - `?fallo=html`, `arquitectura`, `costos`, `catalogo`, `plantillas` o `informe`: falla una vez la llamada al
 *    servicio indicado (también admiten `:siempre`).
 *  - `?velocidad=2`: divide las duraciones por el factor indicado.
 * Los valores inválidos se ignoran. No contiene importaciones de implementaciones mock.
 */
import { assessmentSteps, generationSteps } from '@/domain/steps'
import type { FailureRule, MockServiceConfig } from '@/services/contracts'

/** Intervalo admitido para `velocidad`: más de 0 y hasta 10 veces. */
export const MAX_SPEED_FACTOR = 10

const STEP_NUMBER = /^[1-9]\d*$/
const SPEED = /^\d+(\.\d+)?$/

/** Destinos sin pasos: la llamada completa al servicio falla. */
const SERVICE_TARGETS: Readonly<Record<string, FailureRule['target']>> = {
  catalogo: 'catalog',
  plantillas: 'templates',
  html: 'html',
  arquitectura: 'architecture',
  costos: 'cost',
  informe: 'report',
}

function parseServiceFailure(parts: string[]): FailureRule | null {
  const [name, mode, ...rest] = parts
  const target = name === undefined ? undefined : SERVICE_TARGETS[name]
  if (!target || rest.length > 0) return null
  if (mode !== undefined && mode !== 'siempre') return null
  return { target, mode: mode === 'siempre' ? 'always' : 'once' }
}

function parseFailure(value: string): FailureRule | null {
  const parts = value.split(':')
  if (parts[0] !== undefined && Object.hasOwn(SERVICE_TARGETS, parts[0])) return parseServiceFailure(parts)
  const [target, step, mode, ...rest] = parts
  if (rest.length > 0 || step === undefined || !STEP_NUMBER.test(step)) return null
  if (mode !== undefined && mode !== 'siempre') return null
  const steps = target === 'evaluacion' ? assessmentSteps : target === 'generacion' ? generationSteps : null
  if (!steps) return null
  const definition = steps[Number(step) - 1]
  if (!definition) return null
  return {
    target: target === 'evaluacion' ? 'assessment' : 'generation',
    stepId: definition.id,
    mode: mode === 'siempre' ? 'always' : 'once',
  }
}

function parseSpeed(value: string): number | null {
  if (!SPEED.test(value)) return null
  const speed = Number(value)
  return speed > 0 && speed <= MAX_SPEED_FACTOR ? speed : null
}

/** Traduce el `search` de la URL (o un `URLSearchParams`) en el subconjunto de `MockServiceConfig` que afecta. */
export function parseDemoConfig(search: string | URLSearchParams): Partial<MockServiceConfig> {
  const params = typeof search === 'string' ? new URLSearchParams(search) : search
  const config: Partial<MockServiceConfig> = {}
  const failures = params.getAll('fallo').flatMap((value) => {
    const rule = parseFailure(value.trim().toLowerCase())
    return rule ? [rule] : []
  })
  if (failures.length > 0) config.failures = failures
  const speedValue = params.get('velocidad')
  if (speedValue !== null) {
    const speed = parseSpeed(speedValue.trim())
    if (speed !== null) config.speedFactor = speed
  }
  return config
}


