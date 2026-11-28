import fc from 'fast-check'
import type { AssessmentResult, AssessmentStepId, ServiceError, SimulationAction, SimulationState } from '@/types'
import { initialSimulationState, simulationReducer } from './simulationReducer'

type S = SimulationState<AssessmentStepId, AssessmentResult>
type A = SimulationAction<AssessmentStepId, AssessmentResult>

const IDS: AssessmentStepId[] = ['read-source-code', 'read-documentation', 'understand-architecture']
const error: ServiceError = { code: 'SIMULATED_FAILURE', retryable: true }
const result: AssessmentResult = {
  assessmentId: 'a', applicationId: 'b', applicationName: 'c', status: 'completed', startedAt: '', completedAt: '', durationMs: 1,
}
const run = (state: S, ...actions: A[]): S => actions.reduce((s, a) => simulationReducer(s, a), state)
const idle = (): S => initialSimulationState()
const started = (): S => run(idle(), { type: 'START', runId: 1, stepIds: IDS })
const begin = (id: AssessmentStepId, percent = 0): Extract<A, { type: 'STEP_STARTED' }> => ({ type: 'STEP_STARTED', runId: 1, stepId: id, activityMessage: { key: 'common.loading' }, percent })
const finish = (id: AssessmentStepId, percent: number): Extract<A, { type: 'STEP_COMPLETED' }> => ({ type: 'STEP_COMPLETED', runId: 1, stepId: id, percent })

describe('simulationReducer', () => {
  it('START deja todos los pasos pendientes y la simulación en ejecución', () => {
    const s = started()
    expect(s.status).toBe('running')
    expect(s.steps.map((x) => x.status)).toEqual(['pending', 'pending', 'pending'])
    expect(s.percent).toBe(0)
    expect(s.runId).toBe(1)
  })

  it('recorre un flujo completo y COMPLETE exige todos los pasos completados', () => {
    let s = started()
    expect(simulationReducer(s, { type: 'COMPLETE', runId: 1, result })).toBe(s)
    s = run(s, begin(IDS[0]!), finish(IDS[0]!, 30), begin(IDS[1]!, 30), finish(IDS[1]!, 60), begin(IDS[2]!, 60), finish(IDS[2]!, 100))
    s = simulationReducer(s, { type: 'COMPLETE', runId: 1, result })
    expect(s.status).toBe('completed')
    expect(s.percent).toBe(100)
    expect(s.result).toBe(result)
  })

  it('ignora acciones con runId obsoleto y transiciones inválidas devolviendo el mismo objeto', () => {
    const s = started()
    expect(simulationReducer(s, { ...begin(IDS[0]!), runId: 99 })).toBe(s)
    expect(simulationReducer(s, begin(IDS[1]!))).toBe(s) // el paso anterior no está completado
    expect(simulationReducer(s, finish(IDS[0]!, 10))).toBe(s) // no está en curso
    expect(simulationReducer(s, { type: 'START', runId: 2, stepIds: IDS })).toBe(s)
    expect(simulationReducer(idle(), { type: 'RETRY', runId: 2 })).toEqual(idle())
    expect(simulationReducer(idle(), begin(IDS[0]!))).toEqual(idle())
  })

  it('el porcentaje nunca disminuye', () => {
    const s = run(started(), begin(IDS[0]!, 40), { type: 'ACTIVITY', runId: 1, stepId: IDS[0]!, activityMessage: { key: 'common.actions.retry' }, percent: 10 })
    expect(s.percent).toBe(40)
    expect(s.activityMessage).toEqual({ key: 'common.actions.retry' })
  })

  it('un fallo en el último paso permite reintentar solo ese paso', () => {
    let s = run(started(), begin(IDS[0]!), finish(IDS[0]!, 33), begin(IDS[1]!, 33), finish(IDS[1]!, 66), begin(IDS[2]!, 66))
    s = simulationReducer(s, { type: 'STEP_FAILED', runId: 1, stepId: IDS[2]!, error })
    expect(s.status).toBe('failed')
    expect(s.error).toBe(error)
    s = simulationReducer(s, { type: 'RETRY', runId: 2 })
    expect(s.status).toBe('running')
    expect(s.steps.map((x) => x.status)).toEqual(['completed', 'completed', 'pending'])
    expect(s.error).toBeNull()
    expect(s.percent).toBe(66)
    s = run(s, { ...begin(IDS[2]!, 66), runId: 2 })
    expect(s.steps[2]?.status).toBe('in-progress')
  })

  it('CANCEL descarta el progreso solo si está en ejecución o fallida', () => {
    const running = run(started(), begin(IDS[0]!, 5))
    expect(simulationReducer(running, { type: 'CANCEL' })).toEqual(idle())
    const i = idle()
    expect(simulationReducer(i, { type: 'CANCEL' })).toBe(i)
  })

  it('RESET restaura el estado inicial desde cualquier estado', () => {
    expect(simulationReducer(started(), { type: 'RESET' })).toEqual(idle())
  })

  describe('propiedades', () => {
    const actionArb: fc.Arbitrary<A> = fc.oneof(
      fc.record({ type: fc.constant('START' as const), runId: fc.integer({ min: 0, max: 3 }), stepIds: fc.constant(IDS) }),
      fc.record({
        type: fc.constant('STEP_STARTED' as const), runId: fc.integer({ min: 0, max: 3 }), stepId: fc.constantFrom(...IDS),
        activityMessage: fc.constant({ key: 'common.loading' as const }), percent: fc.integer({ min: 0, max: 100 }),
      }),
      fc.record({
        type: fc.constant('ACTIVITY' as const), runId: fc.integer({ min: 0, max: 3 }), stepId: fc.constantFrom(...IDS),
        activityMessage: fc.constant({ key: 'common.actions.retry' as const }), percent: fc.integer({ min: 0, max: 100 }),
      }),
      fc.record({
        type: fc.constant('STEP_COMPLETED' as const), runId: fc.integer({ min: 0, max: 3 }), stepId: fc.constantFrom(...IDS),
        percent: fc.integer({ min: 0, max: 100 }),
      }),
      fc.record({ type: fc.constant('STEP_FAILED' as const), runId: fc.integer({ min: 0, max: 3 }), stepId: fc.constantFrom(...IDS), error: fc.constant(error) }),
      fc.record({ type: fc.constant('COMPLETE' as const), runId: fc.integer({ min: 0, max: 3 }), result: fc.constant(result) }),
      fc.record({ type: fc.constant('RETRY' as const), runId: fc.integer({ min: 0, max: 3 }) }),
      fc.constant({ type: 'CANCEL' as const }),
    )

    it('mantiene invariantes con cualquier secuencia de acciones', () => {
      fc.assert(
        fc.property(fc.array(actionArb, { maxLength: 40 }), (actions) => {
          let state = idle()
          for (const action of actions) {
            const next = simulationReducer(state, action)
            if (state.status === 'running' && next.status === 'running' && next.runId === state.runId) {
              expect(next.percent).toBeGreaterThanOrEqual(state.percent)
            }
            expect(next.steps.filter((s) => s.status === 'in-progress').length).toBeLessThanOrEqual(1)
            const active = next.steps.findIndex((s) => s.status === 'in-progress' || s.status === 'failed')
            if (active > 0) expect(next.steps.slice(0, active).every((s) => s.status === 'completed')).toBe(true)
            expect(next.percent).toBeGreaterThanOrEqual(0)
            expect(next.percent).toBeLessThanOrEqual(100)
            state = next
          }
        }),
      )
    })

    it('una acción obsoleta no cambia el estado', () => {
      fc.assert(
        fc.property(fc.array(actionArb, { maxLength: 20 }), (actions) => {
          const state = actions.reduce((s, a) => simulationReducer(s, a), idle())
          const stale = simulationReducer(state, { type: 'STEP_COMPLETED', runId: state.runId + 5, stepId: IDS[0]!, percent: 50 })
          expect(stale).toBe(state)
        }),
      )
    })
  })
})

