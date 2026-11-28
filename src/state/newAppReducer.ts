/** Reducer del flujo de nueva aplicación (design 4.3, Req 7.4, 7.7, 7.8, 8.16, 16.1, 16.3, edge case 10). */
import { sourceKey } from '@/domain/source/sourceKey'
import type { CustomRequirementsDraft, GenerationResult, GenerationStepId, NewAppAction, NewAppState, SimulationAction } from '@/types'
import { errorResource, idleResource, loadingResource, stripPrefix, successResource } from './reducerUtils'
import { initialSimulationState, simulationReducer } from './simulationReducer'

type GenerationSimulationAction = SimulationAction<GenerationStepId, GenerationResult>

export const EMPTY_CUSTOM_DRAFT: CustomRequirementsDraft = {
  name: '',
  description: '',
  domain: '',
  domainOther: '',
  objectives: [''],
  features: [''],
  userTypes: [''],
}

function emptyArtifacts(): NewAppState['artifacts'] {
  return { application: idleResource(), architecture: idleResource(), costComparison: idleResource() }
}

export function initialNewAppState(): NewAppState {
  return {
    mode: 'template',
    selectedTemplateId: null,
    customDraft: EMPTY_CUSTOM_DRAFT,
    source: null,
    generation: initialSimulationState(),
    artifacts: emptyArtifacts(),
  }
}

export function newAppReducer(state: NewAppState, action: NewAppAction): NewAppState {
  switch (action.type) {
    case 'RESET':
      return initialNewAppState()
    case 'SET_MODE':
      return state.mode === action.mode ? state : { ...state, mode: action.mode }
    case 'SELECT_TEMPLATE':
      return state.selectedTemplateId === action.templateId ? state : { ...state, selectedTemplateId: action.templateId }
    case 'UPDATE_DRAFT':
      return { ...state, customDraft: { ...state.customDraft, ...action.draft } }
    case 'CONFIRM_SOURCE': {
      if (state.source && sourceKey(state.source) === sourceKey(action.source)) return state
      // Otra fuente: el resultado generado y sus artefactos ya no corresponden.
      return { ...state, source: action.source, generation: initialSimulationState(), artifacts: emptyArtifacts() }
    }
    case 'ARTIFACT_STARTED':
      return { ...state, artifacts: { ...state.artifacts, [action.artifact]: loadingResource() } }
    case 'ARTIFACT_SUCCEEDED':
      return { ...state, artifacts: { ...state.artifacts, [action.artifact]: successResource(action.data) } }
    case 'ARTIFACT_FAILED':
      return { ...state, artifacts: { ...state.artifacts, [action.artifact]: errorResource(action.error) } }
    case 'ARTIFACT_RESET':
      return { ...state, artifacts: { ...state.artifacts, [action.artifact]: idleResource() } }
    case 'GENERATION_START':
    case 'GENERATION_STEP_STARTED':
    case 'GENERATION_ACTIVITY':
    case 'GENERATION_STEP_COMPLETED':
    case 'GENERATION_STEP_FAILED':
    case 'GENERATION_COMPLETE':
    case 'GENERATION_RETRY':
    case 'GENERATION_CANCEL':
    case 'GENERATION_RESET': {
      const generation = simulationReducer(state.generation, stripPrefix<typeof action, GenerationSimulationAction>(action, 'GENERATION'))
      return generation === state.generation ? state : { ...state, generation }
    }
    default:
      return state
  }
}

