/**
 * Reducer genérico de simulación, compartido por la evaluación y la generación (design 4.3, Req 16.4, 16.5).
 * Pura: una acción inválida o con `runId` obsoleto devuelve el mismo objeto de estado.
 */
import type { SimulationAction, SimulationState, StepProgress } from '@/types'

export function initialSimulationState<TStepId extends string, TResult>(): SimulationState<TStepId, TResult> {
  return {
    runId: 0,
    status: 'idle',
    steps: [],
    currentStepIndex: -1,
    percent: 0,
    activityMessage: null,
    error: null,
    result: null,
  }
}

function indexOfStep<TStepId extends string>(steps: readonly StepProgress<TStepId>[], stepId: TStepId): number {
  return steps.findIndex((step) => step.id === stepId)
}

function replaceStep<TStepId extends string>(
  steps: readonly StepProgress<TStepId>[],
  index: number,
  status: StepProgress<TStepId>['status'],
): StepProgress<TStepId>[] {
  return steps.map((step, position) => (position === index ? { ...step, status } : step))
}

const clampPercent = (current: number, next: number): number => Math.min(100, Math.max(current, Math.round(next)))

export function simulationReducer<TStepId extends string, TResult>(
  state: SimulationState<TStepId, TResult>,
  action: SimulationAction<TStepId, TResult>,
): SimulationState<TStepId, TResult> {
  switch (action.type) {
    case 'RESET':
      return initialSimulationState()
    case 'CANCEL':
      return state.status === 'running' || state.status === 'failed' ? initialSimulationState() : state
    case 'START': {
      if (state.status !== 'idle' || action.runId <= state.runId || action.stepIds.length === 0) return state
      return {
        ...initialSimulationState(),
        runId: action.runId,
        status: 'running',
        steps: action.stepIds.map((id, index) => ({ id, index, status: 'pending' as const })),
      }
    }
    case 'RETRY': {
      if (state.status !== 'failed' || action.runId <= state.runId) return state
      const failedIndex = state.steps.findIndex((step) => step.status === 'failed')
      if (failedIndex < 0) return state
      return {
        ...state,
        runId: action.runId,
        status: 'running',
        steps: replaceStep(state.steps, failedIndex, 'pending'),
        currentStepIndex: failedIndex,
        error: null,
      }
    }
    default:
      break
  }

  // El resto de acciones pertenecen a una ejecución concreta.
  if (state.status !== 'running' || action.runId !== state.runId) return state

  switch (action.type) {
    case 'STEP_STARTED': {
      const index = indexOfStep(state.steps, action.stepId)
      const step = state.steps[index]
      if (!step || step.status !== 'pending') return state
      if (!state.steps.slice(0, index).every((previous) => previous.status === 'completed')) return state
      return {
        ...state,
        steps: replaceStep(state.steps, index, 'in-progress'),
        currentStepIndex: index,
        activityMessage: action.activityMessage,
        percent: clampPercent(state.percent, action.percent),
      }
    }
    case 'ACTIVITY': {
      const index = indexOfStep(state.steps, action.stepId)
      if (state.steps[index]?.status !== 'in-progress') return state
      return { ...state, activityMessage: action.activityMessage, percent: clampPercent(state.percent, action.percent) }
    }
    case 'STEP_COMPLETED': {
      const index = indexOfStep(state.steps, action.stepId)
      if (state.steps[index]?.status !== 'in-progress') return state
      return {
        ...state,
        steps: replaceStep(state.steps, index, 'completed'),
        percent: clampPercent(state.percent, action.percent),
      }
    }
    case 'STEP_FAILED': {
      const index = indexOfStep(state.steps, action.stepId)
      if (state.steps[index]?.status !== 'in-progress') return state
      return {
        ...state,
        status: 'failed',
        steps: replaceStep(state.steps, index, 'failed'),
        currentStepIndex: index,
        error: action.error,
      }
    }
    case 'COMPLETE': {
      if (state.steps.length === 0 || !state.steps.every((step) => step.status === 'completed')) return state
      return {
        ...state,
        status: 'completed',
        percent: 100,
        activityMessage: null,
        currentStepIndex: state.steps.length - 1,
        result: action.result,
      }
    }
    default:
      return state
  }
}
