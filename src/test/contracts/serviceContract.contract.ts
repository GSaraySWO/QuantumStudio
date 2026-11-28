/**
 * Suite reutilizable de contrato de servicios (tasks 2.7; Req 1.11, 15.2 a 15.6, 15.10, 20.1).
 *
 * Verifica el comportamiento que toda implementación de una interfaz de `services/contracts` debe
 * cumplir, sin conocer ninguna implementación concreta (no importa `services/mock` ni React):
 *
 *  1. Devuelve una `Promise` (sin lanzar de forma síncrona).
 *  2. Respeta la latencia configurada.
 *  3. Resuelve con datos del tipo esperado.
 *  4. Respeta el fallo configurado (`once` y `always`).
 *  5. Rechaza con un `ServiceError` válido (`code`, `params` crudos, `retryable`, sin texto resuelto).
 *  6. Respeta `AbortSignal` (ya abortada y abortada durante la llamada).
 *  7. No deja temporizadores pendientes tras cancelar.
 *
 * Uso: cada operación se describe con un `OperationContract` y se registra con
 * `describeServiceContract`. Cada verificación (`check*`) es además una función independiente que
 * lanza si se viola el contrato, de modo que se puede probar que la suite falla (ver
 * `serviceContract.test.ts`). Las verificaciones usan temporizadores falsos de Vitest y los
 * restauran siempre.
 */
import { describe, expect, it, vi } from 'vitest'
import type { RequestOptions } from '@/services/contracts'
import type { ServiceError, ServiceErrorCode } from '@/types'

/** Escenario con el que la implementación bajo prueba debe configurarse. */
export interface ContractScenario {
  /**
   * Tiempo en ms (fijo, sin variación) tras el cual una llamada exitosa debe resolverse. Para
   * trabajos largos la implementación lo traduce a su duración total.
   */
  latencyMs: number
  /** `none`: sin fallos. `once`: la primera llamada falla y las siguientes tienen éxito. `always`: siempre falla. */
  failure: 'none' | 'once' | 'always'
}

/** Instancia aislada de la implementación, ya configurada para un escenario. */
export interface OperationHarness<TResult> {
  invoke(options?: RequestOptions): Promise<TResult>
}

/** Descripción de una operación de servicio para la suite. */
export interface OperationContract<TResult> {
  name: string
  /** Crea una implementación nueva configurada para el escenario. Se llama tras activar los temporizadores falsos. */
  setup(scenario: ContractScenario): OperationHarness<TResult>
  /** Verifica en tiempo de ejecución que el valor cumple el tipo del contrato. Debe lanzar si no. */
  assertResult(value: TResult): void
  /** Latencia a usar en las pruebas. Por defecto 500 (mínimo 2). */
  latencyMs?: number
}

/** Ayuda de inferencia para declarar una operación con su tipo de resultado. */
export function defineOperationContract<TResult>(
  contract: OperationContract<TResult>,
): OperationContract<TResult> {
  return contract
}

const DEFAULT_LATENCY_MS = 500

/** Todos los códigos de `ServiceErrorCode`; `Record` obliga a mantenerlo sincronizado con el tipo. */
const SERVICE_ERROR_CODES: Record<ServiceErrorCode, true> = {
  SIMULATED_FAILURE: true,
  NETWORK: true,
  TIMEOUT: true,
  NOT_FOUND: true,
  VALIDATION: true,
  ABORTED: true,
  UNKNOWN: true,
}

type Outcome<T> =
  | { state: 'pending' }
  | { state: 'fulfilled'; value: T }
  | { state: 'rejected'; error: unknown }

interface Tracked<T> {
  outcome(): Outcome<T>
}

function track<T>(promise: Promise<T>): Tracked<T> {
  let current: Outcome<T> = { state: 'pending' }
  promise.then(
    (value) => {
      current = { state: 'fulfilled', value }
    },
    (error: unknown) => {
      current = { state: 'rejected', error }
    },
  )
  return { outcome: () => current }
}

/** Deja correr las microtareas pendientes sin avanzar los temporizadores. */
async function flushMicrotasks(): Promise<void> {
  for (let i = 0; i < 20; i += 1) await Promise.resolve()
}

async function withFakeTimers<T>(run: () => Promise<T>): Promise<T> {
  vi.useFakeTimers()
  try {
    return await run()
  } finally {
    vi.clearAllTimers()
    vi.useRealTimers()
  }
}

function latencyOf<T>(contract: OperationContract<T>): number {
  const latency = contract.latencyMs ?? DEFAULT_LATENCY_MS
  if (!Number.isInteger(latency) || latency < 2) {
    throw new Error(`[setup] latencyMs de "${contract.name}" debe ser un entero >= 2 (recibido ${latency}).`)
  }
  return latency
}

/**
 * Llama a la operación comprobando que no lanza de forma síncrona y que devuelve una `Promise`.
 */
function callOperation<T>(
  contract: OperationContract<T>,
  harness: OperationHarness<T>,
  options?: RequestOptions,
): Promise<T> {
  let result: unknown
  try {
    result = harness.invoke(options)
  } catch (error) {
    throw new Error(
      `[contract:promise] "${contract.name}" lanzó de forma síncrona en lugar de rechazar la promesa: ${String(error)}`,
    )
  }
  expect(result instanceof Promise, `[contract:promise] "${contract.name}" debe devolver una Promise`).toBe(true)
  return result as Promise<T>
}

/** Verifica la forma de un `ServiceError` (Req 15.10). */
export function assertServiceError(error: unknown, label = 'error'): asserts error is ServiceError {
  expect(error !== null && typeof error === 'object', `[contract:error] ${label} debe ser un objeto ServiceError`).toBe(true)
  const candidate = error as Record<string, unknown>
  expect(
    typeof candidate.code === 'string' && Object.hasOwn(SERVICE_ERROR_CODES, candidate.code),
    `[contract:error] ${label}.code debe ser un ServiceErrorCode válido (recibido ${String(candidate.code)})`,
  ).toBe(true)
  // El error no lleva texto resuelto: la presentación lo traduce por su código (Req 25.5, 29.7).
  expect(Object.hasOwn(candidate, 'message'), `[contract:error] ${label} no debe incluir un mensaje resuelto`).toBe(false)
  if (candidate.params !== undefined) {
    const params = candidate.params as Record<string, unknown>
    expect(
      typeof params === 'object' && params !== null && Object.values(params).every((v) => typeof v === 'string' || typeof v === 'number'),
      `[contract:error] ${label}.params debe ser un objeto de textos o números crudos`,
    ).toBe(true)
  }
  expect(typeof candidate.retryable, `[contract:error] ${label}.retryable debe ser boolean`).toBe('boolean')
  if (candidate.stepId !== undefined) {
    expect(typeof candidate.stepId, `[contract:error] ${label}.stepId debe ser string cuando existe`).toBe('string')
  }
}

/** 1. Devuelve una Promise y no lanza de forma síncrona (Req 15.2). */
export async function checkReturnsPromise<T>(contract: OperationContract<T>): Promise<void> {
  await withFakeTimers(async () => {
    const latencyMs = latencyOf(contract)
    const harness = contract.setup({ latencyMs, failure: 'none' })
    const promise = callOperation(contract, harness)
    track(promise)
    await vi.advanceTimersByTimeAsync(latencyMs)
  })
}

/** 2. Respeta la latencia configurada: pendiente antes, resuelta exactamente al cumplirse (Req 15.3, 1.11). */
export async function checkHonorsLatency<T>(contract: OperationContract<T>): Promise<void> {
  await withFakeTimers(async () => {
    const latencyMs = latencyOf(contract)
    const harness = contract.setup({ latencyMs, failure: 'none' })
    const call = track(callOperation(contract, harness))

    await vi.advanceTimersByTimeAsync(latencyMs - 1)
    expect(
      call.outcome().state,
      `[contract:latency] "${contract.name}" no debe liberarse antes de ${latencyMs} ms`,
    ).toBe('pending')

    await vi.advanceTimersByTimeAsync(1)
    expect(
      call.outcome().state,
      `[contract:latency] "${contract.name}" debe resolverse al cumplirse ${latencyMs} ms`,
    ).toBe('fulfilled')
  })
}

/** 3. Resuelve con datos del tipo del contrato (Req 15.6). */
export async function checkResolvesTypedData<T>(contract: OperationContract<T>): Promise<void> {
  await withFakeTimers(async () => {
    const latencyMs = latencyOf(contract)
    const harness = contract.setup({ latencyMs, failure: 'none' })
    const call = track(callOperation(contract, harness))
    await vi.advanceTimersByTimeAsync(latencyMs)

    const outcome = call.outcome()
    expect(
      outcome.state,
      `[contract:success] "${contract.name}" debe resolverse sin fallos configurados`,
    ).toBe('fulfilled')
    if (outcome.state === 'fulfilled') {
      expect(outcome.value, `[contract:success] "${contract.name}" no debe resolver undefined`).not.toBeUndefined()
      try {
        contract.assertResult(outcome.value)
      } catch (error) {
        throw new Error(
          `[contract:success] "${contract.name}" resolvió datos que no cumplen el tipo del contrato: ${
            error instanceof Error ? error.message : String(error)
          }`,
        )
      }
    }
  })
}

/** 4 y 5. Respeta el fallo configurado y rechaza con un ServiceError válido (Req 15.4, 15.10). */
export async function checkHonorsConfiguredFailure<T>(contract: OperationContract<T>): Promise<void> {
  await withFakeTimers(async () => {
    const latencyMs = latencyOf(contract)

    const always = contract.setup({ latencyMs, failure: 'always' })
    for (const attempt of [1, 2]) {
      const call = track(callOperation(contract, always))
      await vi.advanceTimersByTimeAsync(latencyMs)
      const outcome = call.outcome()
      expect(
        outcome.state,
        `[contract:failure] "${contract.name}" con fallo "always" debe rechazar (intento ${attempt})`,
      ).toBe('rejected')
      if (outcome.state === 'rejected') {
        assertServiceError(outcome.error, `error de "${contract.name}" (always, intento ${attempt})`)
        expect(
          outcome.error.code,
          `[contract:failure] un fallo configurado no debe informarse como ABORTED`,
        ).not.toBe('ABORTED')
      }
    }

    const once = contract.setup({ latencyMs, failure: 'once' })
    const first = track(callOperation(contract, once))
    await vi.advanceTimersByTimeAsync(latencyMs)
    const firstOutcome = first.outcome()
    expect(
      firstOutcome.state,
      `[contract:failure] "${contract.name}" con fallo "once" debe rechazar la primera llamada`,
    ).toBe('rejected')
    if (firstOutcome.state === 'rejected') {
      assertServiceError(firstOutcome.error, `error de "${contract.name}" (once)`)
    }

    const second = track(callOperation(contract, once))
    await vi.advanceTimersByTimeAsync(latencyMs)
    const secondOutcome = second.outcome()
    expect(
      secondOutcome.state,
      `[contract:failure] "${contract.name}" con fallo "once" debe resolverse en la segunda llamada`,
    ).toBe('fulfilled')
    if (secondOutcome.state === 'fulfilled') contract.assertResult(secondOutcome.value)
  })
}

/** Espera un rechazo `ABORTED` ya sin avanzar temporizadores (la cancelación debe ser inmediata). */
function expectAborted<T>(contract: OperationContract<T>, call: Tracked<T>, when: string): void {
  const outcome = call.outcome()
  expect(
    outcome.state,
    `[contract:abort] "${contract.name}" debe rechazar al cancelar ${when}`,
  ).toBe('rejected')
  if (outcome.state === 'rejected') {
    assertServiceError(outcome.error, `error de cancelación de "${contract.name}" (${when})`)
    expect(
      outcome.error.code,
      `[contract:abort] "${contract.name}" debe rechazar con código ABORTED al cancelar ${when}`,
    ).toBe('ABORTED')
  }
}

/** 6 y 7. Cancelación con una señal ya abortada: rechaza con ABORTED y no deja temporizadores (Req 15.5). */
export async function checkAbortBeforeCall<T>(contract: OperationContract<T>): Promise<void> {
  await withFakeTimers(async () => {
    const latencyMs = latencyOf(contract)
    const harness = contract.setup({ latencyMs, failure: 'none' })
    const baseline = vi.getTimerCount()

    const controller = new AbortController()
    controller.abort()
    const call = track(callOperation(contract, harness, { signal: controller.signal }))
    await flushMicrotasks()

    expectAborted(contract, call, 'antes de la llamada')
    expect(
      vi.getTimerCount(),
      `[contract:timers] "${contract.name}" dejó temporizadores pendientes tras una señal ya abortada`,
    ).toBe(baseline)

    await vi.advanceTimersByTimeAsync(latencyMs * 2)
    expect(call.outcome().state, `[contract:abort] el resultado no debe cambiar tras avanzar el tiempo`).toBe('rejected')
  })
}

/** 6 y 7. Cancelación durante la llamada: rechaza con ABORTED y no deja temporizadores (Req 15.5). */
export async function checkAbortDuringCall<T>(contract: OperationContract<T>): Promise<void> {
  await withFakeTimers(async () => {
    const latencyMs = latencyOf(contract)
    const harness = contract.setup({ latencyMs, failure: 'none' })
    const baseline = vi.getTimerCount()

    const controller = new AbortController()
    const call = track(callOperation(contract, harness, { signal: controller.signal }))

    await vi.advanceTimersByTimeAsync(Math.floor(latencyMs / 2))
    expect(call.outcome().state, `[setup] "${contract.name}" debe seguir pendiente a mitad de la latencia`).toBe('pending')

    controller.abort()
    await flushMicrotasks()

    expectAborted(contract, call, 'durante la llamada')
    expect(
      vi.getTimerCount(),
      `[contract:timers] "${contract.name}" dejó temporizadores pendientes tras cancelar durante la llamada`,
    ).toBe(baseline)

    // Aunque el tiempo siga avanzando, la llamada cancelada no puede resolverse ni cambiar de resultado.
    await vi.advanceTimersByTimeAsync(latencyMs * 2)
    expect(call.outcome().state, `[contract:abort] "${contract.name}" cambió de resultado tras cancelar`).toBe('rejected')
    expect(vi.getTimerCount(), `[contract:timers] aparecieron temporizadores tras cancelar`).toBe(baseline)
  })
}

/** Registra todas las pruebas de contrato de una operación. */
export function describeOperationContract<T>(contract: OperationContract<T>): void {
  describe(`contrato: ${contract.name}`, () => {
    it('devuelve una Promise', () => checkReturnsPromise(contract))
    it('respeta la latencia configurada', () => checkHonorsLatency(contract))
    it('resuelve con datos del tipo del contrato', () => checkResolvesTypedData(contract))
    it('respeta el fallo configurado con un ServiceError válido', () => checkHonorsConfiguredFailure(contract))
    it('rechaza con ABORTED y sin temporizadores si la señal ya está abortada', () => checkAbortBeforeCall(contract))
    it('rechaza con ABORTED y sin temporizadores si se cancela durante la llamada', () => checkAbortDuringCall(contract))
  })
}

/** Registra la suite para todas las operaciones de un servicio. */
export function describeServiceContract(
  serviceName: string,
  operations: readonly OperationContract<unknown>[],
): void {
  describe(`servicio: ${serviceName}`, () => {
    for (const operation of operations) describeOperationContract(operation)
  })
}
