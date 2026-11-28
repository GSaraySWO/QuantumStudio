import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { assessmentSteps, generationSteps } from '@/domain/steps'
import { assessmentActivityKeys, generationActivityKeys } from '@/mocks/data/activityMessages'
import { tFor } from '@/test/localeFixtures'
import type { StepEvent } from '@/services/contracts'
import type { AssessmentStepId, ServiceError } from '@/types'
import { createMockContext, defaultMockConfig } from './context'
import { delay } from './delay'
import { abortedError, createServiceError, isAbortedError, isServiceError, throwIfAborted } from './errors'
import { createFailureInjector } from './failureInjector'
import { runJob } from './jobRunner'
import { createSeededRandom } from './seededRandom'

beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  vi.clearAllTimers()
  vi.useRealTimers()
})

describe('errors (9.1)', () => {
  it('crea errores tipados con mensaje en español y retryable según el código', () => {
    expect(createServiceError('SIMULATED_FAILURE')).toMatchObject({ code: 'SIMULATED_FAILURE', retryable: true })
    expect(createServiceError('NETWORK').retryable).toBe(true)
    expect(createServiceError('TIMEOUT').retryable).toBe(true)
    expect(createServiceError('VALIDATION').retryable).toBe(false)
    expect(createServiceError('NOT_FOUND').retryable).toBe(false)
    expect(createServiceError('ABORTED').retryable).toBe(false)
    expect(createServiceError('UNKNOWN', { stepId: 's' })).toEqual({ code: 'UNKNOWN', retryable: true, stepId: 's' })
    // Sin texto resuelto: solo código, parámetros y reintento (Req 25.5).
    expect(createServiceError('NETWORK')).not.toHaveProperty('message')
    expect(createServiceError('VALIDATION', { params: { field: 'name' } })).toEqual({ code: 'VALIDATION', retryable: false, params: { field: 'name' } })
  })
  it('reconoce errores y cancelaciones', () => {
    expect(isServiceError(createServiceError('UNKNOWN'))).toBe(true)
    expect(isServiceError(new Error('x'))).toBe(false)
    expect(isServiceError(null)).toBe(false)
    expect(isAbortedError(abortedError())).toBe(true)
    expect(isAbortedError(createServiceError('NETWORK'))).toBe(false)
  })
  it('throwIfAborted lanza solo con una señal cancelada', () => {
    const controller = new AbortController()
    expect(() => throwIfAborted(controller.signal)).not.toThrow()
    expect(() => throwIfAborted()).not.toThrow()
    controller.abort()
    expect(() => throwIfAborted(controller.signal)).toThrow()
  })
})

describe('delay (9.1)', () => {
  it('resuelve exactamente tras el tiempo configurado', async () => {
    let done = false
    void delay(1000).then(() => {
      done = true
    })
    await vi.advanceTimersByTimeAsync(999)
    expect(done).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    expect(done).toBe(true)
    expect(vi.getTimerCount()).toBe(0)
  })
  it('rechaza con ABORTED y limpia el temporizador al cancelar', async () => {
    const controller = new AbortController()
    const promise = delay(1000, controller.signal)
    const outcome = promise.catch((e: unknown) => e)
    expect(vi.getTimerCount()).toBe(1)
    controller.abort()
    expect(await outcome).toMatchObject({ code: 'ABORTED' })
    expect(vi.getTimerCount()).toBe(0)
  })
  it('con una señal ya cancelada rechaza sin crear temporizadores', async () => {
    const controller = new AbortController()
    controller.abort()
    await expect(delay(10, controller.signal)).rejects.toMatchObject({ code: 'ABORTED' })
    expect(vi.getTimerCount()).toBe(0)
  })
  it('rechaza tiempos inválidos', async () => {
    await expect(delay(-1)).rejects.toBeInstanceOf(RangeError)
    await expect(delay(Number.NaN)).rejects.toBeInstanceOf(RangeError)
  })
})

describe('seededRandom (9.1)', () => {
  it('misma semilla, misma secuencia; semillas distintas difieren', () => {
    const a = createSeededRandom(7)
    const b = createSeededRandom(7)
    const c = createSeededRandom(8)
    const seqA = Array.from({ length: 10 }, () => a.next())
    expect(Array.from({ length: 10 }, () => b.next())).toEqual(seqA)
    expect(Array.from({ length: 10 }, () => c.next())).not.toEqual(seqA)
    seqA.forEach((v) => expect(v >= 0 && v < 1).toBe(true))
  })
  it('int respeta el rango y valida argumentos', () => {
    const r = createSeededRandom(3)
    for (let i = 0; i < 200; i += 1) {
      const v = r.int(400, 900)
      expect(v >= 400 && v <= 900 && Number.isInteger(v)).toBe(true)
    }
    expect(r.int(5, 5)).toBe(5)
    expect(() => r.int(2, 1)).toThrow(RangeError)
    expect(() => r.int(0.5, 2)).toThrow(RangeError)
  })
})

describe('failureInjector (9.1)', () => {
  it('once falla una vez y luego tiene éxito', () => {
    const injector = createFailureInjector([{ target: 'catalog', mode: 'once' }])
    expect(injector.check('catalog')).toMatchObject({ code: 'SIMULATED_FAILURE', retryable: true })
    expect(injector.check('catalog')).toBeNull()
    expect(injector.check('catalog')).toBeNull()
  })
  it('always falla siempre', () => {
    const injector = createFailureInjector([{ target: 'html', mode: 'always' }])
    for (let i = 0; i < 3; i += 1) expect(injector.check('html')).not.toBeNull()
  })
  it('solo afecta al destino indicado y, en trabajos, al paso indicado', () => {
    const injector = createFailureInjector([{ target: 'assessment', stepId: 'evaluate-rules', mode: 'once' }])
    expect(injector.check('templates')).toBeNull()
    expect(injector.check('assessment', 'read-source-code')).toBeNull()
    expect(injector.check('assessment', 'evaluate-rules')).toMatchObject({ stepId: 'evaluate-rules' })
    expect(injector.check('assessment', 'evaluate-rules')).toBeNull()
  })
  it('sin reglas nunca falla', () => {
    expect(createFailureInjector([]).check('cost')).toBeNull()
  })
})

describe('context (9.1)', () => {
  it('aplica los valores por defecto del design 7.2', () => {
    const ctx = createMockContext()
    expect(ctx.config).toMatchObject({ latencyMs: { min: 400, max: 900 }, assessmentDurationMs: 30_000, generationDurationMs: 38_000, speedFactor: 1, failures: [], seed: 1 })
    expect(defaultMockConfig.failures).toEqual([])
  })
  it('speedFactor divide las duraciones y un valor inválido se reemplaza por 1', () => {
    expect(createMockContext({ speedFactor: 2 }).jobDuration(30_000)).toBe(15_000)
    expect(createMockContext({ speedFactor: 0 }).config.speedFactor).toBe(1)
    expect(createMockContext({ speedFactor: Number.NaN }).config.speedFactor).toBe(1)
  })
  it('la latencia en rango usa la semilla: misma semilla, mismos tiempos', async () => {
    const waits = async (seed: number) => {
      const ctx = createMockContext({ seed })
      const out: number[] = []
      for (let i = 0; i < 3; i += 1) {
        const start = Date.now()
        let done = false
        void ctx.wait().then(() => {
          done = true
        })
        while (!done) await vi.advanceTimersByTimeAsync(1)
        out.push(Date.now() - start)
      }
      return out
    }
    const a = await waits(5)
    expect(await waits(5)).toEqual(a)
    a.forEach((ms) => expect(ms >= 400 && ms <= 900).toBe(true))
  })
  it('wait con latencia 0 se permite y con señal cancelada rechaza', async () => {
    const ctx = createMockContext({ latencyMs: 0 })
    const p = ctx.wait()
    await vi.advanceTimersByTimeAsync(0)
    await expect(p).resolves.toBeUndefined()
    const controller = new AbortController()
    controller.abort()
    await expect(ctx.wait(controller.signal)).rejects.toMatchObject({ code: 'ABORTED' })
    expect(vi.getTimerCount()).toBe(0)
  })
})

type Event = StepEvent<AssessmentStepId>

function startJob(overrides: Partial<Parameters<typeof runJob<AssessmentStepId>>[0]> = {}) {
  const events: Event[] = []
  const times: number[] = []
  const ctx = createMockContext({ seed: 3 })
  const t0 = Date.now()
  const promise = runJob<AssessmentStepId>({
    steps: assessmentSteps,
    totalDurationMs: 30_000,
    runId: 1,
    messagesFor: (id) => assessmentActivityKeys[id].map((key) => ({ key, params: { name: 'Core' } })),
    random: ctx.random,
    injector: ctx.injector,
    failureTarget: 'assessment',
    callbacks: {
      onEvent: (e) => {
        events.push(e)
        times.push(Date.now() - t0)
      },
    },
    ...overrides,
  })
  const outcome = promise.then(
    () => 'ok' as const,
    (e: unknown) => e as ServiceError,
  )
  return { events, times, outcome }
}

describe('jobRunner (9.2)', () => {
  it('ejecuta los pasos en orden: started, activity y completed, cada uno solo tras el anterior', async () => {
    const { events, outcome } = startJob()
    await vi.advanceTimersByTimeAsync(30_000)
    expect(await outcome).toBe('ok')
    const expected = assessmentSteps.flatMap((s) => [`step-started:${s.id}`, `activity:${s.id}`, `step-completed:${s.id}`])
    expect(events.map((e) => `${e.type}:${e.stepId}`)).toEqual(expected)
  })

  it('cada paso tiene al menos dos mensajes distintos que mencionan la aplicación', async () => {
    const { events, outcome } = startJob()
    await vi.advanceTimersByTimeAsync(30_000)
    await outcome
    for (const step of assessmentSteps) {
      const msgs = events.flatMap((e) => ('activityMessage' in e && e.stepId === step.id ? [e.activityMessage] : []))
      expect(msgs.length).toBeGreaterThanOrEqual(2)
      expect(new Set(msgs.map((m) => m.key)).size).toBeGreaterThanOrEqual(2)
      // El nombre viaja como parámetro crudo; el texto se resuelve al mostrarlo.
      msgs.forEach((m) => expect(m.params?.name).toBe('Core'))
      msgs.forEach((m) => expect(tFor('es').message(m)).toContain('Core'))
    }
  })

  it('el porcentaje nunca disminuye, empieza en 0 y termina en 100', async () => {
    const { events, outcome } = startJob()
    await vi.advanceTimersByTimeAsync(30_000)
    await outcome
    const percents = events.flatMap((e) => ('percent' in e ? [e.percent] : []))
    expect(percents[0]).toBe(0)
    expect(percents.at(-1)).toBe(100)
    percents.forEach((p, i) => {
      expect(Number.isInteger(p)).toBe(true)
      if (i > 0) expect(p).toBeGreaterThanOrEqual(percents[i - 1] ?? 0)
    })
  })

  it.each([20_000, 30_000, 40_000])('termina exactamente en la duración configurada (%i ms)', async (total) => {
    const { events, times, outcome } = startJob({ totalDurationMs: total })
    await vi.advanceTimersByTimeAsync(total - 1)
    expect(events.at(-1)?.type).not.toBe('step-completed')
    expect(events.filter((e) => e.type === 'step-completed')).toHaveLength(7)
    await vi.advanceTimersByTimeAsync(1)
    expect(await outcome).toBe('ok')
    expect(times.at(-1)).toBe(total)
  })

  it('la generación de 10 pasos cumple el rango por defecto de 25 a 50 s', async () => {
    const ctx = createMockContext()
    const events: StepEvent<string>[] = []
    const promise = runJob({
      steps: generationSteps,
      totalDurationMs: ctx.config.generationDurationMs,
      runId: 1,
      messagesFor: (id) => (generationActivityKeys[id as keyof typeof generationActivityKeys] ?? []).map((key) => ({ key, params: { name: 'App' } })),
      random: ctx.random,
      injector: ctx.injector,
      failureTarget: 'generation',
      callbacks: { onEvent: (e) => events.push(e) },
    })
    expect(ctx.config.generationDurationMs).toBeGreaterThanOrEqual(25_000)
    expect(ctx.config.generationDurationMs).toBeLessThanOrEqual(50_000)
    expect(ctx.config.assessmentDurationMs).toBeGreaterThanOrEqual(20_000)
    expect(ctx.config.assessmentDurationMs).toBeLessThanOrEqual(40_000)
    await vi.advanceTimersByTimeAsync(ctx.config.generationDurationMs)
    await promise
    expect(events.filter((e) => e.type === 'step-completed')).toHaveLength(10)
  })

  it('reanuda desde un índice sin repetir los pasos completados', async () => {
    const { events, outcome } = startJob({ resumeFromStepIndex: 5, totalDurationMs: 9000 })
    await vi.advanceTimersByTimeAsync(9000)
    expect(await outcome).toBe('ok')
    expect(events.filter((e) => e.type === 'step-started').map((e) => e.stepId)).toEqual(assessmentSteps.slice(5).map((s) => s.id))
    const first = events[0]
    expect(first && 'percent' in first ? first.percent : -1).toBe(65)
    expect(events.at(-1)).toMatchObject({ type: 'step-completed', percent: 100 })
  })

  it('un fallo emite step-failed, rechaza con stepId y detiene el trabajo', async () => {
    const ctx = createMockContext({ failures: [{ target: 'assessment', stepId: 'evaluate-rules', mode: 'once' }] })
    const { events, outcome } = startJob({ injector: ctx.injector })
    await vi.advanceTimersByTimeAsync(30_000)
    const error = (await outcome) as ServiceError
    expect(error).toMatchObject({ code: 'SIMULATED_FAILURE', stepId: 'evaluate-rules', retryable: true })
    const last = events.at(-1)
    expect(last).toMatchObject({ type: 'step-failed', stepId: 'evaluate-rules', stepIndex: 4 })
    expect(events.some((e) => e.stepId === 'identify-technical-debt')).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('fallo en el último paso y reanudación: solo se repite ese paso', async () => {
    const ctx = createMockContext({ failures: [{ target: 'assessment', stepId: 'generate-report', mode: 'once' }] })
    const first = startJob({ injector: ctx.injector })
    await vi.advanceTimersByTimeAsync(30_000)
    const error = (await first.outcome) as ServiceError
    expect(error.stepId).toBe('generate-report')
    expect(first.events.filter((e) => e.type === 'step-completed')).toHaveLength(7)
    const second = startJob({ injector: ctx.injector, resumeFromStepIndex: 7, totalDurationMs: 3000 })
    await vi.advanceTimersByTimeAsync(3000)
    expect(await second.outcome).toBe('ok')
    expect(second.events.filter((e) => e.type === 'step-started').map((e) => e.stepId)).toEqual(['generate-report'])
    expect(second.events.at(-1)).toMatchObject({ type: 'step-completed', percent: 100 })
  })

  it('cancelar rechaza con ABORTED, no emite más eventos y no deja temporizadores', async () => {
    const controller = new AbortController()
    const { events, outcome } = startJob({ signal: controller.signal })
    await vi.advanceTimersByTimeAsync(7000)
    const count = events.length
    expect(vi.getTimerCount()).toBe(1)
    controller.abort()
    expect(await outcome).toMatchObject({ code: 'ABORTED' })
    expect(vi.getTimerCount()).toBe(0)
    await vi.advanceTimersByTimeAsync(40_000)
    expect(events).toHaveLength(count)
    expect(events.some((e) => e.type === 'step-failed')).toBe(false)
  })

  it('con una señal ya cancelada no emite eventos ni crea temporizadores', async () => {
    const controller = new AbortController()
    controller.abort()
    const { events, outcome } = startJob({ signal: controller.signal })
    expect(await outcome).toMatchObject({ code: 'ABORTED' })
    expect(events).toHaveLength(0)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('rechaza índices de reanudación y duraciones inválidos con VALIDATION', async () => {
    for (const bad of [-1, 9, 1.5]) {
      expect(await startJob({ resumeFromStepIndex: bad }).outcome).toMatchObject({ code: 'VALIDATION' })
    }
    expect(await startJob({ totalDurationMs: -5 }).outcome).toMatchObject({ code: 'VALIDATION' })
  })

  it('es determinista para una misma semilla', async () => {
    const run = async () => {
      const r = startJob()
      await vi.advanceTimersByTimeAsync(30_000)
      await r.outcome
      return r.events
    }
    expect(await run()).toEqual(await run())
  })
})
