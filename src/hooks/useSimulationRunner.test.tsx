import { StrictMode, useReducer, type ReactNode } from 'react'
import { act, renderHook } from '@/test/render'
import { LiveAnnouncerProvider } from '@/app/providers/LiveAnnouncerProvider'
import { initialSimulationState, simulationReducer } from '@/state'
import type { StepEvent } from '@/services/contracts'
import type { ServiceError, SimulationState } from '@/types'
import { useSimulationRunner } from './useSimulationRunner'

/** Tres pasos reales de la evaluación: los anuncios se resuelven desde sus claves (design 20.3). */
type Id = 'read-source-code' | 'read-documentation' | 'understand-architecture'
const IDS: Id[] = ['read-source-code', 'read-documentation', 'understand-architecture']
const failure: ServiceError = { code: 'SIMULATED_FAILURE', retryable: true }

interface Call {
  resumeFromStepIndex?: number
  runId: number
  signal?: AbortSignal
}

/** Trabajo falso: cada paso dura 100 ms y, si `failAt` coincide, emite `step-failed` y rechaza. */
function makeJob(options: { failAt?: () => Id | null; calls: Call[] }) {
  return ({ runId, resumeFromStepIndex = 0, onEvent, signal }: { runId: number; resumeFromStepIndex?: number; onEvent: (e: StepEvent<Id>) => void; signal?: AbortSignal }) => {
    options.calls.push({ runId, resumeFromStepIndex, signal })
    return new Promise<string>((resolve, reject) => {
      const timers: ReturnType<typeof setTimeout>[] = []
      signal?.addEventListener('abort', () => {
        timers.forEach(clearTimeout)
        reject({ code: 'ABORTED', retryable: false })
      })
      IDS.forEach((id, index) => {
        if (index < resumeFromStepIndex) return
        const offset = (index - resumeFromStepIndex) * 100
        timers.push(setTimeout(() => onEvent({ type: 'step-started', runId, stepId: id, stepIndex: index, activityMessage: { key: `activity.assessment.${id}.m1`, params: { name: 'Core' } }, percent: index * 33 }), offset))
        timers.push(
          setTimeout(() => {
            if (options.failAt?.() === id) {
              onEvent({ type: 'step-failed', runId, stepId: id, stepIndex: index, error: failure })
              reject(failure)
              timers.forEach(clearTimeout)
              return
            }
            onEvent({ type: 'step-completed', runId, stepId: id, stepIndex: index, percent: (index + 1) * 33 })
            if (index === IDS.length - 1) resolve('listo')
          }, offset + 90),
        )
      })
    })
  }
}

function setup(options: { failAt?: () => Id | null; strict?: boolean; initial?: SimulationState<Id, string> } = {}) {
  const calls: Call[] = []
  const onCompleted = vi.fn()
  const run = makeJob({ failAt: options.failAt, calls })
  const wrapper = ({ children }: { children: ReactNode }) => {
    const tree = <LiveAnnouncerProvider>{children}</LiveAnnouncerProvider>
    return options.strict === false ? tree : <StrictMode>{tree}</StrictMode>
  }
  const hook = renderHook(
    () => {
      const [state, dispatch] = useReducer(simulationReducer<Id, string>, options.initial ?? initialSimulationState<Id, string>())
      const runner = useSimulationRunner<Id, string>({ state, stepIds: IDS, stepKind: 'assessment', dispatch, run, onCompleted })
      return { state, runner }
    },
    { wrapper },
  )
  return { ...hook, calls, onCompleted }
}

describe('useSimulationRunner', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('con StrictMode deja una sola ejecución vigente y completa en orden', async () => {
    const { result, calls, onCompleted } = setup()
    await act(() => vi.advanceTimersByTimeAsync(0))
    expect(result.current.state.status).toBe('running')
    expect(calls.filter((call) => !call.signal?.aborted)).toHaveLength(1)
    await act(() => vi.advanceTimersByTimeAsync(400))
    expect(result.current.state.status).toBe('completed')
    expect(result.current.state.percent).toBe(100)
    expect(result.current.runner.justCompleted).toBe(true)
    expect(onCompleted).not.toHaveBeenCalled()
    await act(() => vi.advanceTimersByTimeAsync(1500))
    expect(onCompleted).toHaveBeenCalledTimes(1)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('al desmontar aborta la ejecución, cancela el estado y no deja temporizadores', async () => {
    const { result, unmount, calls } = setup({ strict: false })
    await act(() => vi.advanceTimersByTimeAsync(150))
    expect(result.current.state.steps[0]?.status).toBe('completed')
    unmount()
    expect(calls[0]?.signal?.aborted).toBe(true)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('reintenta desde el paso fallido sin repetir los completados', async () => {
    let failAt: Id | null = 'understand-architecture'
    const { result, calls } = setup({ failAt: () => failAt })
    await act(() => vi.advanceTimersByTimeAsync(400))
    expect(result.current.state.status).toBe('failed')
    expect(result.current.state.steps.map((step) => step.status)).toEqual(['completed', 'completed', 'failed'])
    failAt = null
    act(() => {
      result.current.runner.retry()
      result.current.runner.retry() // un segundo intento inmediato no inicia otra ejecución
    })
    const live = calls.filter((call) => !call.signal?.aborted)
    expect(live.at(-1)?.resumeFromStepIndex).toBe(2)
    expect(calls.filter((call) => call.resumeFromStepIndex === 2)).toHaveLength(1)
    await act(() => vi.advanceTimersByTimeAsync(300))
    expect(result.current.state.status).toBe('completed')
  })

  it('llegar con la simulación ya completada no la vuelve a ejecutar ni navega', async () => {
    const done: SimulationState<Id, string> = {
      ...initialSimulationState<Id, string>(),
      runId: 3,
      status: 'completed',
      steps: IDS.map((id, index) => ({ id, index, status: 'completed' as const })),
      percent: 100,
      currentStepIndex: 2,
      result: 'listo',
    }
    const { result, calls, onCompleted } = setup({ initial: done })
    await act(() => vi.advanceTimersByTimeAsync(5000))
    expect(calls).toHaveLength(0)
    expect(result.current.runner.justCompleted).toBe(false)
    expect(onCompleted).not.toHaveBeenCalled()
  })

  it('un rechazo sin evento de paso marca como fallido el paso en curso', async () => {
    const reject = () => Promise.reject(failure)
    const wrapper = ({ children }: { children: ReactNode }) => <LiveAnnouncerProvider>{children}</LiveAnnouncerProvider>
    const { result } = renderHook(
      () => {
        const [state, dispatch] = useReducer(simulationReducer<Id, string>, initialSimulationState<Id, string>())
        useSimulationRunner<Id, string>({ state, stepIds: IDS, stepKind: 'assessment', dispatch, run: reject })
        return state
      },
      { wrapper },
    )
    await act(() => vi.advanceTimersByTimeAsync(0))
    expect(result.current.status).toBe('failed')
    expect(result.current.steps[0]?.status).toBe('failed')
  })
})
