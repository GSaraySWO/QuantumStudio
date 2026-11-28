/** Reducer del flujo de modernización (design 4.3, Req 4.14 a 4.18, 16.1, 16.3). */
import { EMPTY_CATALOG_FILTERS } from '@/domain/catalog/filterLegacyApplications'
import type { AssessmentResult, AssessmentStepId, ModernizationAction, ModernizationState, SimulationAction } from '@/types'
import { errorResource, idleResource, loadingResource, stripPrefix, successResource } from './reducerUtils'
import { initialSimulationState, simulationReducer } from './simulationReducer'

type AssessmentSimulationAction = SimulationAction<AssessmentStepId, AssessmentResult>

export function initialModernizationState(): ModernizationState {
  return {
    filters: EMPTY_CATALOG_FILTERS,
    selectedApplication: null,
    assessment: initialSimulationState(),
    report: idleResource(),
  }
}

export function modernizationReducer(state: ModernizationState, action: ModernizationAction): ModernizationState {
  switch (action.type) {
    case 'RESET':
      return initialModernizationState()
    case 'SET_FILTERS':
      return { ...state, filters: { ...state.filters, ...action.filters } }
    case 'CLEAR_FILTERS':
      return { ...state, filters: EMPTY_CATALOG_FILTERS }
    case 'SELECT_APPLICATION': {
      if (state.selectedApplication?.id === action.application.id) return state
      // Una selección nueva invalida los resultados de la anterior.
      return {
        ...state,
        selectedApplication: action.application,
        assessment: initialSimulationState(),
        report: idleResource(),
      }
    }
    case 'REPORT_STARTED':
      return { ...state, report: loadingResource() }
    case 'REPORT_SUCCEEDED':
      return { ...state, report: successResource(action.data) }
    case 'REPORT_FAILED':
      return { ...state, report: errorResource(action.error) }
    case 'REPORT_RESET':
      return { ...state, report: idleResource() }
    case 'ASSESSMENT_START':
    case 'ASSESSMENT_STEP_STARTED':
    case 'ASSESSMENT_ACTIVITY':
    case 'ASSESSMENT_STEP_COMPLETED':
    case 'ASSESSMENT_STEP_FAILED':
    case 'ASSESSMENT_COMPLETE':
    case 'ASSESSMENT_RETRY':
    case 'ASSESSMENT_CANCEL':
    case 'ASSESSMENT_RESET': {
      const assessment = simulationReducer(state.assessment, stripPrefix<typeof action, AssessmentSimulationAction>(action, 'ASSESSMENT'))
      return assessment === state.assessment ? state : { ...state, assessment }
    }
    default:
      return state
  }
}

