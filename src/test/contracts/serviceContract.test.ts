/**
 * Prueba de la propia suite de contrato (tasks 2.7): se ejecuta contra stubs triviales definidos
 * aquí. Un stub conforme debe pasar todas las verificaciones; cada stub no conforme incumple una
 * sola regla y debe fallar con el mensaje de esa regla (no por un problema de preparación).
 */
import { describe, expect, it, vi } from 'vitest'
import type { LegacyCatalogApi, RequestOptions } from '@/services/contracts'
import type { LegacyApplication, ServiceError } from '@/types'
import {
  assertServiceError,
  checkAbortBeforeCall,
  checkAbortDuringCall,
  checkHonorsConfiguredFailure,
  checkHonorsLatency,
  checkResolvesTypedData,
  checkReturnsPromise,
  defineOperationContract,
  describeServiceContract,
  type ContractScenario,
} from './serviceContract.contract'

const APPLICATION: LegacyApplication = {
  id: 'app-1',
  nameKey: 'modernization.catalog.apps.legacy-04.name',
  descriptionKey: 'modernization.catalog.apps.legacy-04.description',
  technology: 'java8-spring',
  version: '1.0',
  ageYears: 12,
  complexity: 'medium',
  criticality: 'high',
}

type Flaw =
  | 'none'
  | 'sync-result'
  | 'ignores-latency'
  | 'wrong-type'
  | 'ignores-failure'
  | 'plain-error'
  | 'invalid-code'
  | 'resolved-message'
  | 'ignores-abort'
  | 'wrong-abort-code'
  | 'leaks-timer-on-abort'

function serviceError(code: ServiceError['code']): ServiceError {
  return { code, retryable: code !== 'ABORTED' }
}

/**
 * Stub mínimo de `LegacyCatalogApi` basado en `setTimeout`. `flaw` introduce un único
 * incumplimiento del contrato; con `none` es conforme.
 */
function createStub(scenario: ContractScenario, flaw: Flaw): LegacyCatalogApi {
  let calls = 0
  return {
    listLegacyApplications(options?: RequestOptions): Promise<LegacyApplication[]> {
      calls += 1
      const shouldFail =
        flaw !== 'ignores-failure' &&
        (scenario.failure === 'always' || (scenario.failure === 'once' && calls === 1))
      const latency = flaw === 'ignores-latency' ? 0 : scenario.latencyMs
      const signal = options?.signal
      const abortError = serviceError(flaw === 'wrong-abort-code' ? 'UNKNOWN' : 'ABORTED')

      if (flaw === 'sync-result') {
        // Devuelve un thenable que no es una Promise.
        return { then: () => undefined } as unknown as Promise<LegacyApplication[]>
      }

      return new Promise<LegacyApplication[]>((resolve, reject) => {
        if (signal?.aborted && flaw !== 'ignores-abort') {
          if (flaw === 'leaks-timer-on-abort') setTimeout(() => undefined, scenario.latencyMs)
          reject(abortError)
          return
        }
        const timer = setTimeout(() => {
          if (shouldFail) {
            if (flaw === 'plain-error') reject(new Error('fallo'))
            else if (flaw === 'invalid-code') reject({ ...serviceError('UNKNOWN'), code: 'BOOM' })
            else if (flaw === 'resolved-message') reject({ ...serviceError('NETWORK'), message: 'Error de red' })
            else reject(serviceError('SIMULATED_FAILURE'))
            return
          }
          resolve(flaw === 'wrong-type' ? ({ items: [] } as unknown as LegacyApplication[]) : [APPLICATION])
        }, latency)
        if (flaw !== 'ignores-abort') {
          signal?.addEventListener('abort', () => {
            if (flaw !== 'leaks-timer-on-abort') clearTimeout(timer)
            reject(abortError)
          })
        }
      })
    },
  }
}

function catalogContract(flaw: Flaw) {
  return defineOperationContract<LegacyApplication[]>({
    name: `listLegacyApplications (${flaw})`,
    setup: (scenario) => {
      const stub = createStub(scenario, flaw)
      return { invoke: (options) => stub.listLegacyApplications(options) }
    },
    assertResult: (value) => {
      expect(Array.isArray(value)).toBe(true)
      for (const item of value) {
        expect(typeof item.id).toBe('string')
        expect(typeof item.nameKey).toBe('string')
      }
    },
  })
}

// Un stub conforme pasa la suite registrada completa.
describeServiceContract('stub conforme de LegacyCatalogApi', [catalogContract('none')])

describe('la suite de contrato falla ante un stub no conforme', () => {
  const cases: ReadonlyArray<{
    flaw: Flaw
    check: (contract: ReturnType<typeof catalogContract>) => Promise<void>
    reason: RegExp
  }> = [
    { flaw: 'sync-result', check: checkReturnsPromise, reason: /\[contract:promise\].*debe devolver una Promise/ },
    { flaw: 'ignores-latency', check: checkHonorsLatency, reason: /\[contract:latency\].*no debe liberarse antes de 500 ms/ },
    { flaw: 'wrong-type', check: checkResolvesTypedData, reason: /\[contract:success\].*no cumplen el tipo del contrato/ },
    { flaw: 'ignores-failure', check: checkHonorsConfiguredFailure, reason: /\[contract:failure\].*debe rechazar/ },
    { flaw: 'plain-error', check: checkHonorsConfiguredFailure, reason: /\[contract:error\].*code debe ser un ServiceErrorCode válido/ },
    { flaw: 'invalid-code', check: checkHonorsConfiguredFailure, reason: /\[contract:error\].*code debe ser un ServiceErrorCode válido \(recibido BOOM\)/ },
    { flaw: 'resolved-message', check: checkHonorsConfiguredFailure, reason: /\[contract:error\].*no debe incluir un mensaje resuelto/ },
    { flaw: 'ignores-abort', check: checkAbortBeforeCall, reason: /\[contract:abort\].*debe rechazar al cancelar antes de la llamada/ },
    { flaw: 'ignores-abort', check: checkAbortDuringCall, reason: /\[contract:abort\].*debe rechazar al cancelar durante la llamada/ },
    { flaw: 'wrong-abort-code', check: checkAbortDuringCall, reason: /\[contract:abort\].*código ABORTED/ },
    { flaw: 'leaks-timer-on-abort', check: checkAbortBeforeCall, reason: /\[contract:timers\].*temporizadores pendientes/ },
    { flaw: 'leaks-timer-on-abort', check: checkAbortDuringCall, reason: /\[contract:timers\].*temporizadores pendientes/ },
  ]

  it.each(cases)('$flaw falla en $check.name por la regla esperada', async ({ flaw, check, reason }) => {
    await expect(check(catalogContract(flaw))).rejects.toThrow(reason)
  })

  it('el stub conforme pasa cada verificación individual', async () => {
    const contract = catalogContract('none')
    await checkReturnsPromise(contract)
    await checkHonorsLatency(contract)
    await checkResolvesTypedData(contract)
    await checkHonorsConfiguredFailure(contract)
    await checkAbortBeforeCall(contract)
    await checkAbortDuringCall(contract)
  })

  it('rechaza una latencia inválida como problema de preparación, no de contrato', async () => {
    const contract = { ...catalogContract('none'), latencyMs: 1 }
    await expect(checkHonorsLatency(contract)).rejects.toThrow(/\[setup\]/)
  })
})

describe('verificación de temporizadores tras cancelar', () => {
  it('detecta un temporizador pendiente que el stub conforme no deja', async () => {
    vi.useFakeTimers()
    try {
      const stub = createStub({ latencyMs: 500, failure: 'none' }, 'none')
      const controller = new AbortController()
      const call = stub.listLegacyApplications({ signal: controller.signal })
      call.catch(() => undefined)
      expect(vi.getTimerCount()).toBe(1)
      controller.abort()
      await expect(call).rejects.toMatchObject({ code: 'ABORTED' })
      expect(vi.getTimerCount()).toBe(0)
    } finally {
      vi.clearAllTimers()
      vi.useRealTimers()
    }
  })

  it('restaura los temporizadores reales aunque la verificación falle', async () => {
    await expect(checkHonorsLatency(catalogContract('ignores-latency'))).rejects.toThrow()
    expect(vi.isFakeTimers()).toBe(false)
  })
})

describe('assertServiceError', () => {
  it('acepta un ServiceError completo con stepId', () => {
    expect(() => assertServiceError({ ...serviceError('TIMEOUT'), stepId: 'x' })).not.toThrow()
  })
  it.each([null, 'texto', {}, { code: 'NETWORK' }, { code: 'NETWORK', retryable: true, stepId: 3 }, { code: 'NETWORK', retryable: true, message: 'x' }])(
    'rechaza %j',
    (value) => {
      expect(() => assertServiceError(value)).toThrow(/\[contract:error\]/)
    },
  )
})
