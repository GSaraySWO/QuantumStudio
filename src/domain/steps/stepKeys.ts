/** Claves de diccionario de los pasos (design 19.8, 20.1). Los pasos solo guardan ids; el texto se resuelve al mostrarlo. */
import type { MessageKey } from '@/i18n/keys'
import type { AssessmentStepId, GenerationStepId } from '@/types'

export type StepKind = 'assessment' | 'generation'

/** Clave del nombre visible de un paso (`workflow.<kind>.steps.<id>.name`). */
export function stepNameKey(kind: StepKind, id: string): MessageKey {
  return `workflow.${kind}.steps.${id}.name` as MessageKey
}

// Comprobación en compilación: cada id de paso tiene su clave de nombre.
export type StepKeysAreValid = [
  `workflow.assessment.steps.${AssessmentStepId}.name` extends MessageKey ? true : never,
  `workflow.generation.steps.${GenerationStepId}.name` extends MessageKey ? true : never,
]
